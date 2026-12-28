import { FLIGHT_LAND_MS, type FlightHit } from "../../landing"
import { FLIGHT_DASH } from "../flights/dash"
import {
  CLAIM_EASE,
  type ClaimAsk,
  type ClaimKey,
  type ClaimMove,
  defineClaimEase,
  defineClaimFormula,
  readClaimTrack,
} from "../tracks"
import { buildHop, HOP_WAIT } from "./hop"
import { buildPress, PRESS_WAIT } from "./press"
import { buildSplit, SPLIT_WAIT } from "./split"
import { buildToss, getTossWait, type TossShape } from "./toss"
import { buildCurrent, buildWhirl, CURRENT_WAIT, WHIRL_WAIT } from "./turn"

/**
 * 按下領取後的八種過渡：
 * split → 空中分開
 * hop → 落地彈走
 * toss → 拋起就走
 * flip → 高拋翻轉
 * whirl → 原地加速
 * press → 壓住放開
 * slow → 原版放慢
 * now → 原本那版
 **/
export type ClaimWay =
  "split" | "hop" | "toss" | "flip" | "whirl" | "press" | "slow" | "now"

/** 已領的按鈕：什麼時候出現、兩頭怎麼打開、整張卡怎麼變暗、自己怎麼動 */
type ClaimedButton = {
  showAt: number
  gather: ClaimKey[]
  shade: ClaimKey[]
  y: ClaimKey[]
  scaleX: ClaimKey[]
  scaleY: ClaimKey[]
}

/** 從放開手指到全部播完，畫面上每一樣東西的軌道 */
export type ClaimPlan = Omit<ClaimMove, "endAt" | "launch" | "shell"> & {
  /** 往右移多少 */
  x: ClaimKey[]
  opacity: ClaimKey[]
  /** 兩頭收合了多少：0 是按鈕，1 是圓 */
  gather: ClaimKey[]
  /** 變成一顆圓的期間，過了就沒有厚度 */
  disc: { from: number; to: number }
  /** 變形的那一顆從畫面上消失 */
  goneAt: number
  /** 領到才有的已領按鈕 */
  claimed?: ClaimedButton
  /** 金幣怎麼撞看板，沒給就只有金額會放大 */
  hit?: FlightHit
  /** 領到 → 金幣離開；沒領到 → 按鈕開始打開 */
  leaveAt: number
  /** 領到 → 落進看板；沒領到 → 變回可以按的按鈕 */
  doneAt: number
  /** 全部播完 */
  endAt: number
}

/** 按鈕兩頭打開要多久（ms） */
const OPEN_MS = 280
/** 整張卡變暗要多久（ms） */
const SHADE_MS = 300
/** 看板金額離按鈕多遠 */
const TARGET = { x: 8, y: -388.5 }
/** 往上飛 */
const EASE_FLIGHT_UP = defineClaimEase(0.35, 0.2, 0.4, 1)
/** 空殼從側面轉到正面 */
const EASE_FACE = defineClaimFormula(
  (p) => Math.sin((Math.PI / 2) * p),
  "cubic-bezier(0.32, 0.51, 0.64, 1)",
)

/** 拋起就走 */
// prettier-ignore
const TOSS_SHAPE: TossShape = { gatherMs: 175, upMs: 370, height: 48, size: 1.24, turn: 540, turnMs: 470, hangMs: 190, drift: 4, fallMs: 230, bob: 3 }
/** 高拋翻轉 */
// prettier-ignore
const FLIP_SHAPE: TossShape = { gatherMs: 155, upMs: 350, height: 60, size: 1.2, turn: 900, turnMs: 350, hangMs: 200, drift: 4, fallMs: 240, bob: 3, isVertical: true }

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const CLAIM_WAY_WAITS: Record<ClaimWay, string> = {
  split: SPLIT_WAIT,
  hop: HOP_WAIT,
  toss: getTossWait(TOSS_SHAPE),
  flip: getTossWait(FLIP_SHAPE),
  whirl: WHIRL_WAIT,
  press: PRESS_WAIT,
  slow: CURRENT_WAIT,
  now: CURRENT_WAIT,
}

const WAY_BUILDERS: Record<ClaimWay, (ask: ClaimAsk) => ClaimMove> = {
  split: buildSplit,
  hop: buildHop,
  toss: buildToss(TOSS_SHAPE),
  flip: buildToss(FLIP_SHAPE),
  whirl: buildWhirl,
  press: buildPress,
  slow: buildCurrent(1.3),
  now: buildCurrent(1),
}

/** 軌道最後一個點的值 */
const getLast = (keys: ClaimKey[]) => keys[keys.length - 1][1]

/** 起飛時的大小：先拉長再回正，或直接回正 */
const buildLaunchSize = (
  keys: ClaimKey[],
  { endAt, launch }: ClaimMove,
  even: number,
  stretch: number,
  flightMs: number,
): ClaimKey[] => {
  if (launch === "own") return keys
  if (launch === "stretch")
    return [
      ...keys,
      [endAt + 80, even * stretch, CLAIM_EASE.quadOut],
      [endAt + 200, even, CLAIM_EASE.inOut],
    ]
  return [...keys, [endAt + flightMs * 0.2, even]]
}

/** 金幣飛進看板的軌道，與落進看板的時刻；落進去之後還看得到金幣的，再給消失的時刻 */
export type ClaimFlight = { landAt: number; goneAt?: number } & Pick<
  ClaimPlan,
  "x" | "y" | "angle" | "scaleX" | "scaleY" | "opacity"
>

/** 金幣飛進看板：先往上、過了看板上方再落下，越飛越小，快到時淡掉 */
export const buildOverFlight =
  (target: { x: number; y: number }) =>
  (move: ClaimMove): ClaimFlight => {
    const { endAt, launch } = move
    /** 飛行的直線距離 */
    const distance = Math.hypot(target.x, target.y)
    /** 飛多久（ms），距離越遠越久 */
    const flightMs = 400 + 18.7 * Math.sqrt(distance)
    /** 飛過看板上方多高再落下 */
    const over = Math.min(120, Math.max(48, distance * 0.3))
    const y = getLast(move.y)
    const angle = getLast(move.angle)
    const halfway = endAt + flightMs / 2
    const landAt = endAt + flightMs
    const even =
      launch === "own" ? 1 : (getLast(move.scaleX) + getLast(move.scaleY)) / 2
    const shrink: ClaimKey[] = [
      [halfway, even],
      [landAt, 0.45, CLAIM_EASE.quadOut],
    ]
    return {
      landAt,
      x: [
        [0, 0],
        [endAt, 0],
        [endAt + flightMs * 0.75, target.x, CLAIM_EASE.inOut],
      ],
      y: [
        ...move.y,
        [endAt, y],
        [halfway, Math.min(y, target.y) - over, EASE_FLIGHT_UP],
        [landAt, target.y, CLAIM_EASE.quadIn],
      ],
      angle: [
        ...move.angle,
        [endAt, angle],
        [landAt, angle + 360, CLAIM_EASE.inOut],
      ],
      scaleX: [
        ...buildLaunchSize(move.scaleX, move, even, 0.93, flightMs),
        ...shrink,
      ],
      scaleY: [
        ...buildLaunchSize(move.scaleY, move, even, 1.12, flightMs),
        ...shrink,
      ],
      opacity: [
        [endAt + flightMs * 0.9, 1],
        [landAt, 0],
      ],
    }
  }

/** 已領的按鈕從哪一刻往兩邊打開、整張卡從哪一刻變暗 */
const buildClaimedOpen = (
  openAt: number,
  shadeAt: number,
): Pick<ClaimedButton, "gather" | "shade"> => ({
  gather: [
    [0, 1],
    [openAt, 1],
    [openAt + OPEN_MS, 0, CLAIM_EASE.open],
  ],
  shade: [
    [shadeAt, 0],
    [shadeAt + SHADE_MS, 1, CLAIM_EASE.quadOut],
  ],
})

/** 已領的按鈕怎麼來：空殼掉回原位、跟金幣一起壓扁後彈回，或從金幣背後打開 */
const buildClaimed = (move: ClaimMove): ClaimedButton => {
  const { shell, endAt, launch } = move
  if (shell) {
    const { from, land } = shell
    const size = readClaimTrack(move.scaleX)(from)
    const faceAt = from + 150
    const faceSize = size + ((1 - size) * 150) / (land - from)
    return {
      showAt: from,
      ...buildClaimedOpen(land + 40, land + 30),
      y: [
        [from, readClaimTrack(move.y)(from)],
        [land, 0, CLAIM_EASE.quadIn],
      ],
      // 從側面轉到正面，落地壓扁再彈回
      scaleX: [
        [from, 0.03],
        [faceAt, faceSize, EASE_FACE],
        [land, 1],
        [land + 45, 1.14, CLAIM_EASE.quadOut],
        [land + 285, 1, CLAIM_EASE.open],
      ],
      scaleY: [
        [from, size],
        [land, 1],
        [land + 45, 0.86, CLAIM_EASE.quadOut],
        [land + 285, 1, CLAIM_EASE.open],
      ],
    }
  }
  const isPressed = launch === "own"
  return {
    showAt: isPressed ? endAt : endAt - 10,
    ...buildClaimedOpen(isPressed ? endAt + 40 : endAt + 25, endAt + 60),
    y: [[0, 0]],
    scaleX: isPressed
      ? [
          [endAt, 1.2],
          [endAt + 200, 1, CLAIM_EASE.open],
        ]
      : [[0, 1]],
    scaleY: isPressed
      ? [
          [endAt, 0.78],
          [endAt + 200, 1, CLAIM_EASE.open],
        ]
      : [[0, 1]],
  }
}

/** 怎麼飛、怎麼撞看板 */
type ClaimLeave = {
  buildFlight: (move: ClaimMove) => ClaimFlight
  hit?: FlightHit
}

/** 每一種過渡接哪一種飛法：空中分開接蓄力直衝，其他的接原本的飛法 */
const getLeave = (way: ClaimWay): ClaimLeave =>
  way === "split"
    ? {
        buildFlight: FLIGHT_DASH.build({ amount: TARGET }),
        hit: FLIGHT_DASH.hit,
      }
    : { buildFlight: buildOverFlight(TARGET) }

/** 某一種過渡在這一次的完整時間表：過渡本身 → 領到就飛進看板，沒領到就打開成按鈕；怎麼飛可以換 */
export const buildClaimPlan = (
  way: ClaimWay,
  ask: ClaimAsk,
  { buildFlight, hit } = getLeave(way),
): ClaimPlan => {
  const move = WAY_BUILDERS[way](ask)
  const { gatherMs, endAt, launch: _launch, shell: _shell, ...tracks } = move
  const gather: ClaimKey[] = [
    [0, 0],
    [gatherMs, 1, CLAIM_EASE.gather],
  ]
  const discFrom = gatherMs - 5

  if (ask.isClaimed) {
    const { landAt, goneAt = landAt, ...flight } = buildFlight(move)
    return {
      ...tracks,
      ...flight,
      gatherMs,
      gather,
      disc: { from: discFrom, to: goneAt },
      goneAt,
      claimed: buildClaimed(move),
      hit,
      leaveAt: endAt,
      doneAt: landAt,
      endAt: landAt + (hit ? FLIGHT_LAND_MS : 500),
    }
  }

  const readyAt = endAt + OPEN_MS
  return {
    ...tracks,
    gatherMs,
    gather: [...gather, [endAt, 1], [readyAt, 0, CLAIM_EASE.open]],
    x: [[0, 0]],
    opacity: [[0, 1]],
    disc: { from: discFrom, to: endAt },
    goneAt: readyAt,
    leaveAt: endAt,
    doneAt: readyAt,
    endAt: readyAt + 900,
  }
}
