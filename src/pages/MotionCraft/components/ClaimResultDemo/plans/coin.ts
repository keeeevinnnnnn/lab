import { TRACK_EASE } from "../../../tracks"
import { RESULT_COIN_SPOT } from "../constants"
import {
  readResultValue,
  repeatResultRound,
  RESULT_CURVE,
  toResultScene,
} from "./scenes"
import {
  burstBar,
  burstRays,
  COIN_LAND_MS,
  COIN_TOP_MS,
  dropToast,
  GATHER_MS,
  gatherButton,
  landCoin,
  raiseStage,
  REOPEN_READY_MS,
  reopenButton,
  REST_MS,
} from "./shared"
import type { ResultFrame, ResultFrames, ResultWayPlan } from "./types"
import { range, sumBy } from "lodash"

const { quadOut, quadIn, step } = TRACK_EASE
const { settle, back, sway, even } = RESULT_CURVE

/** 按鈕收完後每一半還露多少（px） */
const KEEP = 15
/** 第一次拋起：起跳、到最高點、落回按鈕位置的時刻（ms），拋多高（px） */
export const TOSS = { fromMs: 170, topMs: 400, landMs: 550, y: -46 }
/** 第一次側過來的時刻，在這裡把圓換成金幣（ms） */
export const EDGE_MS = Math.round(
  TOSS.fromMs + (TOSS.topMs - TOSS.fromMs) * (1 - Math.SQRT1_2),
)
/** 金幣是停好時的幾倍：跟圓一樣大、第一次拋到最高點、坐在按鈕的位置、領到後跳到最高點 */
const SCALE = { ball: 0.54, top: 0.74, rest: 0.62, jump: 0.86 }
/** 坐在按鈕的位置時，離停好的位置多遠（px） */
export const REST_Y = 10
/** 拋到最高點時，離停好的位置多遠（px） */
const TOP_Y = RESULT_COIN_SPOT.y + TOSS.y
/** 等的時候一輪：壓扁、彈回、蹲下、起跳、最高點、落地，從上一次落地算起（ms） */
const HOP = {
  squashMs: 70,
  backMs: 200,
  crouchMs: 350,
  upMs: 420,
  topMs: 600,
  everyMs: 760,
}
/** 等的時候三下一組：每一下跳多高（px）、翻幾個半圈 */
const HOPS = [
  { y: -10, flip: 2 },
  { y: -10, flip: 2 },
  { y: -17, flip: 4 },
]
/** 領到：蹲下、跳到最高點、砸中各要多久（ms） */
const JUMP = { crouchMs: 50, riseMs: 165, slamMs: 150 }
/** 領到：背景多久壓暗，最晚在砸中前多久暗完（ms） */
const DIM = { ms: 180, leadMs: 40 }
/** 砸中時離停好的位置多遠（px） */
const SLAM_SPOT = { x: 6.7, y: 27 }
/** 沒領到：從最高點掉回去多久、原地矮跳一下多久、到最高點多久（ms）、多高（px） */
const SINK = { fallMs: 160, hopMs: 200, hopTopMs: 90, y: -7 }
/** 沒領到：按鈕開始打開後多久跳提示（ms） */
const TOAST_LAG_MS = 110
/** 沒領到：按鈕變回來之後左右搖（px），一共多久（ms） */
const SHAKE = { x: [0, -5, 4.5, -3, 1.8, 0], ms: 240 }

/** 等的時候第幾下怎麼跳 */
const getHop = (round: number) => HOPS[round % HOPS.length]

/** 等的時候第幾下起跳前，已經翻了幾個半圈；第一次拋起翻了兩個 */
const getHopFlip = (round: number) =>
  2 + sumBy(range(round), (index) => getHop(index).flip)

/** 等的時候：坐在按鈕的位置，一下一下小跳，第三下高一點 */
const buildHops = (until: number): ResultFrames => {
  const repeat = (build: (at: number, round: number) => ResultFrame[]) =>
    repeatResultRound(TOSS.landMs, HOP.everyMs, until, build)
  return {
    coin: repeat((at, round) => {
      const { y, flip } = getHop(round)
      const flipFrom = getHopFlip(round)
      return [
        [at, { y: REST_Y, scaleX: 1, scaleY: 1 }],
        [
          at + HOP.squashMs,
          { y: REST_Y + 2, scaleX: 1.1, scaleY: 0.86 },
          settle,
        ],
        [at + HOP.backMs, { y: REST_Y, scaleX: 1, scaleY: 1 }, sway],
        [at + HOP.crouchMs, { y: REST_Y, scaleX: 1, scaleY: 1 }],
        [
          at + HOP.upMs,
          { y: REST_Y + 1.5, scaleX: 1.07, scaleY: 0.91, flip: flipFrom },
          sway,
        ],
        [at + HOP.upMs + 70, { scaleX: 1, scaleY: 1 }, settle],
        [at + HOP.topMs, { y: REST_Y + y }, quadOut],
        [at + HOP.everyMs, { y: REST_Y }, quadIn],
        [at + HOP.everyMs, { flip: flipFrom + flip }],
      ]
    }),
    shade: repeat((at) => [
      [at, { opacity: 1, scale: 1 }],
      [at + HOP.upMs, { opacity: 1, scale: 1 }],
      [at + HOP.topMs, { opacity: 0.7, scale: 0.8 }, quadOut],
      [at + HOP.everyMs, { opacity: 1, scale: 1 }, quadIn],
    ]),
    card: repeat((at, round) => [
      [at, { y: 0 }],
      [at + 60, { y: round % HOPS.length ? 1 : 2 }, settle],
      [at + 220, { y: 0 }, sway],
    ]),
  }
}

/** 按下去到結果回來：收成圓 → 拋起來，側過來換成金幣 → 落回按鈕的位置 → 原地小跳 */
const buildWait = (until: number) =>
  toResultScene(
    gatherButton(KEEP),
    {
      chip: [[GATHER_MS, { opacity: 0 }, step]],
      ball: [
        [GATHER_MS - 40, { opacity: 0 }],
        [GATHER_MS, { opacity: 1, scaleX: 1, scaleY: 1 }],
        [TOSS.fromMs, { y: 0, scale: 1, flip: 0 }],
        [TOSS.fromMs, { scaleX: 1.14, scaleY: 0.84 }, sway],
        [EDGE_MS, { scaleX: 1, scaleY: 1 }, settle],
        [EDGE_MS, { opacity: 0 }, step],
        [TOSS.topMs, { y: TOSS.y, flip: 1 }, quadOut],
        [TOSS.topMs, { scale: SCALE.top / SCALE.ball }, quadOut],
      ],
      coin: [
        [EDGE_MS - 1, { opacity: 0 }],
        [TOSS.fromMs, { ...RESULT_COIN_SPOT, scale: SCALE.ball, flip: 0 }],
        [EDGE_MS, { opacity: 1 }, step],
        [TOSS.topMs, { y: TOP_Y, scale: SCALE.top, flip: 1 }, quadOut],
        [TOSS.landMs, { y: REST_Y, scale: SCALE.rest }, quadIn],
        [TOSS.landMs, { flip: 2 }],
      ],
      shade: [
        [GATHER_MS - 60, { opacity: 0, scale: 0.6 }],
        [TOSS.fromMs, { opacity: 0.8, scale: 1 }],
        [TOSS.topMs, { opacity: 0.25, scale: 0.5 }, quadOut],
        [TOSS.landMs, { opacity: 1, scale: 1 }, quadIn],
      ],
    },
    buildHops(until),
  )

/** 接上結果那一刻，金幣多高、多大、翻了幾個半圈、是不是在第一次拋起的最高點、是不是在半空 */
export const readCoin = (heardAt: number) => {
  const waiting = buildWait(heardAt)
  const read = (name: "y" | "scale" | "flip") =>
    readResultValue(waiting, "coin", name, heardAt)
  const y = read("y")
  return {
    y,
    scale: read("scale"),
    flip: read("flip"),
    // 裝置忙的時候會晚幾格才接上，還沒落地都算在最高點
    isAtTop: heardAt < TOSS.landMs,
    isInAir: y < REST_Y - 1,
  }
}

/** 結果在往下掉的時候回來，等落地那一下才接；其餘的馬上接 */
const getGoAt = (replyMs: number) => {
  if (replyMs <= TOSS.topMs) return TOSS.topMs
  if (replyMs <= TOSS.landMs) return TOSS.landMs
  const sinceLand = (replyMs - TOSS.landMs) % HOP.everyMs
  return sinceLand <= HOP.topMs ? replyMs : replyMs - sinceLand + HOP.everyMs
}

/** 領到：哪一刻起跳、到最高點、砸中（ms）；已經在最高點就直接砸，在半空就不用蹲 */
const getJump = (heardAt: number) => {
  const { isAtTop, isInAir } = readCoin(heardAt)
  const upAt = isInAir ? 0 : JUMP.crouchMs
  const topAt = isAtTop ? 0 : upAt + JUMP.riseMs
  return { upAt, topAt, hitAt: topAt + JUMP.slamMs }
}

/** 沒領到：哪一刻落地、按鈕開始打開、可以再按（ms） */
const getSink = (heardAt: number) => {
  const landAt = readCoin(heardAt).isAtTop ? SINK.fallMs : SINK.hopMs
  const reopenAt = landAt + 40
  return { landAt, reopenAt, readyAt: reopenAt + REOPEN_READY_MS }
}

/** 收成金幣：按鈕收成圓、拋起來變金幣 → 還沒回就落回原位小跳 → 領到就跳起來砸開結果窗，自己彈起來落在底框上；沒領到就在側面換回圓，打開成按鈕 */
export const COIN_WAY: ResultWayPlan = {
  getGoAt,
  wait: buildWait,
  open: ({ heardAt, stampFrom }) => {
    const { flip } = readCoin(heardAt)
    const { upAt, topAt, hitAt } = getJump(heardAt)
    /** 砸中時正面朝前 */
    const hitFlip = Math.ceil(flip + (topAt ? 1.5 : 0.9))
    const crouch: ResultFrame[] = [
      [upAt, { y: REST_Y + 3, scaleX: 1.16, scaleY: 0.78 }, settle],
    ]
    const rise: ResultFrame[] = [
      [upAt + 70, { scaleX: 1, scaleY: 1 }, settle],
      [topAt, { y: TOP_Y, scale: SCALE.jump }, quadOut],
    ]
    /** 起跳時卡片被踩一下 */
    const kick: ResultFrame[] = [
      [upAt, { y: 2 }, settle],
      [upAt + 170, { y: 0 }, sway],
    ]
    const landAt = hitAt + COIN_LAND_MS
    return toResultScene(
      {
        mask: [
          [0, { opacity: 0 }],
          [Math.min(DIM.ms, hitAt - DIM.leadMs), { opacity: 1 }],
        ],
        coin: [
          ...(upAt ? crouch : []),
          ...(topAt ? rise : []),
          [upAt, { x: RESULT_COIN_SPOT.x, flip }],
          [hitAt, { x: SLAM_SPOT.x }, sway],
          [hitAt, { y: SLAM_SPOT.y, scale: 1.14 }, quadIn],
          [hitAt, { flip: hitFlip }, even],
          [hitAt, { scaleX: 1, scaleY: 1 }],
          [hitAt + 35, { scaleX: 1.2, scaleY: 0.76 }, settle],
          [hitAt + 120, { scaleX: 1, scaleY: 1 }, back],
          [hitAt + COIN_TOP_MS, { y: -52, scale: 1.12 }, quadOut],
          [landAt, { y: 0, scale: 1 }, quadIn],
          [landAt, { x: 0 }],
          [landAt, { flip: hitFlip + 2 }, even],
        ],
        shade: [[upAt + 90, { opacity: 0, scale: 0.5 }]],
        card: upAt ? kick : [[80, { y: 0 }, sway]],
      },
      burstBar(hitAt, stampFrom),
      burstRays(hitAt),
      raiseStage(hitAt),
      landCoin(hitAt),
    )
  },
  getOpenTiming: (heardAt) => {
    const { hitAt } = getJump(heardAt)
    return { readMs: hitAt + 50, doneMs: hitAt + REST_MS }
  },
  fail: (heardAt) => {
    const { y, scale, flip, isAtTop } = readCoin(heardAt)
    const { landAt, reopenAt, readyAt } = getSink(heardAt)
    /** 下一次側過來是第幾個半圈，太近的不算；落地時正面朝前 */
    const edge = Math.ceil(flip - 0.4) + 0.5
    const swapAt = Math.round((landAt * (edge - flip)) / (edge + 0.5 - flip))
    /** 矮跳一下多高；在最高點就不用跳 */
    const hopTop = Math.min(y, REST_Y + SINK.y)
    const turn: ResultFrame = [landAt, { flip: edge + 0.5 }]
    /** 圓的位置從按鈕中心算起，大小從圓本身算起 */
    const ballFrom = {
      y: y - RESULT_COIN_SPOT.y,
      scale: scale / SCALE.ball,
      flip,
      scaleX: 1,
      scaleY: 1,
    }
    const coinHop: ResultFrame[] = [[SINK.hopTopMs, { y: hopTop }, quadOut]]
    const ballHop: ResultFrame[] = [
      [SINK.hopTopMs, { y: hopTop - RESULT_COIN_SPOT.y }, quadOut],
    ]
    return toResultScene(
      {
        coin: [
          [60, { scaleX: 1, scaleY: 1 }],
          [swapAt, { opacity: 0 }, step],
          ...(isAtTop ? [] : coinHop),
          [landAt, { y: RESULT_COIN_SPOT.y, scale: SCALE.ball }, quadIn],
          turn,
        ],
        ball: [
          [0, ballFrom],
          [swapAt, { opacity: 1 }, step],
          ...(isAtTop ? [] : ballHop),
          [landAt, { y: 0, scale: 1 }, quadIn],
          turn,
          [landAt, { scaleX: 1, scaleY: 1 }],
          [reopenAt, { scaleX: 1.18, scaleY: 0.8 }, settle],
          [reopenAt, { opacity: 0 }, step],
        ],
        shade: [
          [landAt, { opacity: 0.8, scale: 1 }],
          [reopenAt + 60, { opacity: 0 }],
        ],
        card: [[60, { y: 0 }, sway]],
        button: SHAKE.x.map((x, index) => [
          readyAt + (SHAKE.ms * index) / (SHAKE.x.length - 1),
          { x },
        ]),
      },
      reopenButton(reopenAt),
      dropToast(reopenAt + TOAST_LAG_MS),
    )
  },
  getFailTiming: (heardAt) => {
    const { reopenAt, readyAt } = getSink(heardAt)
    return {
      toastMs: reopenAt + TOAST_LAG_MS,
      readyMs: readyAt,
      doneMs: readyAt + SHAKE.ms,
    }
  },
  rules: {
    wait: `- 按鈕壓一下，左右兩頭往中間收成圓，${TOSS.fromMs} 往上拋，第一次側過來（${EDGE_MS}）換成金幣，${TOSS.topMs} 到最高點
- ${TOSS.topMs} 是分路的那一刻：結果已經回來就從最高點直接接下去，沒有第二次起跳；還沒回來就落回按鈕的位置，${TOSS.landMs} 落地
- 之後坐在按鈕的位置一下一下小跳，一輪 ${HOP.everyMs}，跳 ${-HOPS[0].y}px 翻一圈，每第三下跳 ${-HOPS[2].y}px 翻兩圈，落地一定正面朝前
- 每次落地卡片往下沉一點，底下的影子跟著高度變小變淡
- 例外：往下掉的途中結果回來，等落地那一下才接`,
    open: `- 在第一次的最高點接上：不停頓，${JUMP.slamMs} 直接砸到底框的位置
- 坐在原位時接上：蹲 ${JUMP.crouchMs} → 跳 ${JUMP.riseMs} 到最高點 → ${JUMP.slamMs} 砸下去；正在小跳的半空就不用蹲，從當下的高度接著往上
- 砸中時正面朝前。底框、金額、人都從這一下開始，不能提早；底框是左右兩半從中間往外滑開，不是整張拉寬
- 砸完彈起來，落在底框上的就是同一枚，全程沒有換過`,
    fail: `- 在第一次的最高點接上：${SINK.fallMs} 掉回按鈕的位置；其餘都是原地矮跳一下（${SINK.hopMs}）
- 途中側過來那一刻換回圓，落地正面朝前 → 按鈕往兩頭打開（${REOPEN_READY_MS}）
- 打開完換回原本的按鈕，這一刻就能再按；接著原本的按鈕自己左右搖兩下（${SHAKE.ms}），搖的時候按下去就直接開始下一次
- 提示在按鈕的字開始回來時才跳；畫面全程不壓暗，卡片不晃`,
  },
}
