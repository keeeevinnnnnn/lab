import {
  loopTrack,
  readTrack,
  TRACK_EASE,
  type TrackKey,
  type TrackStep,
} from "../../tracks"
import { FLIGHT_RUSH } from "../ClaimCoinDemo/detail/flights/dash"
import { buildFlightLanding, FLIGHT_LAND_MS } from "../ClaimCoinDemo/landing"
import {
  CLAIM_CURVE,
  CLAIM_LEAVE_MS,
  CLAIM_LEAVE_Y,
  type ClaimMotion,
  toClaimMotion,
} from "./components/ClaimAllWindow/plans"
import { CLAIM_PAGE_CARDS, CLAIM_PAGE_ROLL_STEPS } from "./constants"
import { range } from "lodash"

const { step, out } = TRACK_EASE
const { settle, back, rise, sway } = CLAIM_CURVE

/** 窗後面的活動頁，一段完整的時間表 */
export type ClaimPagePlan = {
  /** 每一樣東西各自怎麼動，名字是選擇器 */
  motions: Record<string, ClaimMotion>
  /** 會跑的金額：看板上哪一個 → 停在第幾格 */
  rolls: Record<string, TrackKey[]>
  /** 可以接下一步（ms） */
  goAt: number
  /** 全部播完（ms） */
  endAt: number
}

/** 按下領取全部：縮到多小、變多淡、各多久；結果再快也要等到變淡（ms） */
const PRESS = { scale: 0.94, ms: 90, opacity: 0.72, dimMs: 160 }
/** 等後端：多久後開始、一輪多久、兩張卡隔多久（ms）、抬多高（px）、抬起與放下多久（ms） */
const WAIT = {
  fromMs: 350,
  ms: 1120,
  lagMs: 110,
  y: -7,
  upMs: 140,
  downMs: 220,
}
/** 結果回來後，還抬著的卡多久放下（ms） */
const REST_MS = 160
/** 沒領到：左右晃的位移（px）、一共多久（ms） */
const SHAKE = { x: [0, -5, 4, -3, 2.5, -1.2, 0], ms: 360 }

/** 窗的下緣原本在手機的哪裡（px） */
const WINDOW_BOTTOM = 540
/** 窗的下緣升過哪個高度（px）那一塊就換成已領：領取全部、看板整張 */
const PASS_AT = { button: 170, board: 60 }
/** 任務卡：第一張的正中間在哪、兩張隔多遠（px） */
const CARD = { top: 245, gap: 98 }
/** 換成已領時跳多高（px）、多久（ms） */
const HOP = { y: -9, ms: 280 }
/** 待領金額歸零要跑多久（ms） */
const EMPTY_MS = 300

/** 第 index 張任務卡 */
const getCard = (index: number) => `.claimPage-card:nth-child(${index + 1})`

/** 按下領取全部 → 等後端 → 領到就停好，沒領到就晃一下 */
export const buildPageWait = (
  replyMs: number,
  isClaimed: boolean,
  /** 露出來的任務卡有幾張可以領 */
  count: number,
): ClaimPagePlan => {
  const goAt = Math.max(replyMs, PRESS.dimMs)
  const { fromMs, ms, lagMs, y, upMs, downMs } = WAIT
  /** 由下往上輪流抬起來 */
  const lifts = range(count).map((index) => {
    const lag = lagMs * (count - 1 - index)
    const round: TrackStep[] = [
      [lag, 0],
      [upMs, y, rise],
      [downMs, 0, sway],
      [ms - lag - upMs - downMs, 0],
    ]
    const track = loopTrack([[fromMs, 0]], round, Math.max(goAt, fromMs))
    const lift: ClaimMotion = {
      y: [...track, [Math.max(goAt, fromMs) + REST_MS, 0, sway]],
    }
    return [getCard(index), lift]
  })
  /** 按鈕按下去；沒領到就彈回來，可以再按 */
  const scale: TrackKey[] = [
    [0, 1],
    [PRESS.ms, PRESS.scale, settle],
  ]
  const opacity: TrackKey[] = [
    [0, 1],
    [PRESS.dimMs, PRESS.opacity],
  ]
  const released: ClaimPagePlan["motions"] = {
    ".claimPage-button": {
      scale: [...scale, [goAt, PRESS.scale], [goAt + 220, 1, back]],
      opacity: [...opacity, [goAt, PRESS.opacity], [goAt + 120, 1]],
    },
    ".claimPage-board": {
      x: SHAKE.x.map((x, index) => [
        goAt + (SHAKE.ms * index) / (SHAKE.x.length - 1),
        x,
      ]),
    },
  }
  return {
    motions: {
      ...(goAt > fromMs && Object.fromEntries(lifts)),
      ...(isClaimed ? { ".claimPage-button": { scale, opacity } } : released),
    },
    rolls: {},
    goAt,
    endAt: goAt + (isClaimed ? REST_MS : SHAKE.ms) + 20,
  }
}

/** 窗現在往上走了多遠 */
const readLeave = readTrack(CLAIM_LEAVE_Y)
/** 按下 Confirm 之後多久，窗的下緣升到某個高度（ms） */
const findPass = (height: number) =>
  range(64, CLAIM_LEAVE_MS, 2).find(
    (ms) => WINDOW_BOTTOM + readLeave(ms) <= height,
  ) ?? CLAIM_LEAVE_MS

/** 換成已領時輕跳一下 */
const hop = (at: number): ClaimMotion =>
  toClaimMotion([
    [at, { y: 0 }],
    [at + HOP.ms * 0.35, { y: HOP.y }, out],
    [at + HOP.ms, { y: 0 }, sway],
  ])

/** 換成已領的那一層蓋上來 */
const cover = (at: number): ClaimMotion => ({
  opacity: [
    [at, 0],
    [at + 60, 1],
  ],
})

/** 金額一格一格跑到最後 */
const rollAll = (at: number, ms: number): TrackKey[] => [
  [0, 0],
  ...range(1, CLAIM_PAGE_ROLL_STEPS + 1).map((index): TrackKey => [
    at + (ms * index) / CLAIM_PAGE_ROLL_STEPS,
    index,
    step,
  ]),
]

/** 按 Confirm：窗往上走，升過哪一塊那一塊就換成已領 → 看板露出來，錢入帳 */
const buildPageLeave = (): ClaimPagePlan => {
  const buttonAt = findPass(PASS_AT.button)
  const landAt = findPass(PASS_AT.board)
  // 錢到看板的反應跟單筆領取同一套
  const { row, amount, board, light, figure } = buildFlightLanding(
    FLIGHT_RUSH.hit,
    landAt,
  )
  const cards = range(CLAIM_PAGE_CARDS).flatMap((index) => {
    const at = findPass(CARD.top + CARD.gap * index)
    return [
      [getCard(index), hop(at)],
      [`${getCard(index)} .claimPage-done`, cover(at)],
    ]
  })
  return {
    motions: {
      ...Object.fromEntries(cards),
      ".claimPage-button": {
        ...hop(buttonAt),
        scale: [
          [0, PRESS.scale],
          [buttonAt, PRESS.scale],
          [buttonAt + 160, 1, back],
        ],
        opacity: [
          [0, PRESS.opacity],
          [buttonAt, PRESS.opacity],
          [buttonAt + 60, 1],
        ],
      },
      ".claimPage-button .claimPage-done": cover(buttonAt),
      ".claimPage-today": { scale: amount },
      ".claimPage-board": { y: board },
      ".claimPage-glow": light ?? {},
      ".claimPage-chest": {
        y: figure?.y,
        scaleX: figure?.wide,
        scaleY: figure?.tall,
      },
    },
    rolls: {
      ".claimPage-pill .claimPage-strip": rollAll(buttonAt, EMPTY_MS),
      ".claimPage-today .claimPage-strip": row,
    },
    goAt: landAt,
    endAt: landAt + FLIGHT_LAND_MS,
  }
}

/** 按 Confirm 之後活動頁的時間表，領幾關都一樣 */
export const CLAIM_PAGE_LEAVE = buildPageLeave()
