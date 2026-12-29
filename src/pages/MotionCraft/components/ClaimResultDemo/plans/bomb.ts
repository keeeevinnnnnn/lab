import { TRACK_EASE } from "../../../tracks"
import { RESULT_SHARDS, RESULT_TO_BAR } from "../constants"
import { repeatResultRound, RESULT_CURVE, toResultScene } from "./scenes"
import {
  burstBar,
  burstRays,
  DIM_PAGE,
  dropToast,
  GATHER_MS,
  gatherButton,
  landCoin,
  popCoin,
  raiseStage,
  REOPEN_READY_MS,
  reopenButton,
  REST_MS,
  shakeCard,
} from "./shared"
import type { ResultFrame, ResultFrames, ResultWayPlan } from "./types"

const { quadOut, quadIn, step } = TRACK_EASE
const { settle, fall, sway } = RESULT_CURVE

/** 炸彈冒出來、火花點著、開始一下一下跳的時刻，跳一下多久（ms） */
const WAIT = { bombMs: 140, sparkMs: 290, tickMs: 470, everyMs: 460 }
/** 按鈕收完後每一半還露多少（px） */
const KEEP = 13
/** 領到：蹲下、跳到最高、炸開的時刻（ms） */
const BLAST = { crouchMs: 60, topMs: 150, hitMs: 240 }
/** 結果再快也要等多久（ms） */
const MIN_WAIT_MS = 620
/** 沒領到：火花熄掉、炸彈縮回去、按鈕開始打開的時刻（ms） */
const FIZZLE = { outMs: 100, sagMs: 170, openMs: 260 }

/** 炸彈一下一下鼓起來，左右輪流歪；火花跟著一大一小 */
const buildTicks = (until: number): ResultFrames => ({
  bomb: repeatResultRound(WAIT.tickMs, WAIT.everyMs, until, (at, round) => [
    [at, { scaleX: 1, scaleY: 1, tilt: 0 }],
    [
      at + 100,
      { scaleX: 1.14, scaleY: 1.12, tilt: round % 2 ? 7 : -7 },
      settle,
    ],
    [at + 260, { scaleX: 0.98, scaleY: 0.99, tilt: 0 }, sway],
    [at + 340, { scaleX: 1, scaleY: 1 }, sway],
  ]),
  spark: repeatResultRound(WAIT.tickMs, WAIT.everyMs, until, (at) => [
    [at, { scale: 1, tilt: 0 }],
    [at + 100, { scale: 1.45, tilt: 24 }, settle],
    [at + 230, { scale: 0.85, tilt: 6 }, sway],
    [at + 340, { scale: 1.2, tilt: -16 }, sway],
    [at + WAIT.everyMs - 1, { scale: 1, tilt: 0 }, sway],
  ]),
})

/** 小金幣從底框的位置炸出去：往外往上飛 → 掉一段 → 不見 */
const SHARD_FRAMES: ResultFrames = Object.fromEntries(
  RESULT_SHARDS.map(({ x, y, scale, tilt, ms }, index) => {
    const topAt = BLAST.hitMs + ms * 0.5
    const endAt = BLAST.hitMs + ms
    const frames: ResultFrame[] = [
      [BLAST.hitMs - 1, { opacity: 0 }],
      [
        BLAST.hitMs,
        { opacity: 1, x: 0, y: 0, scale: 0.4, tilt: 0, flip: 0 },
        step,
      ],
      [topAt, { x: x * 0.86, y, scale }, settle],
      [endAt - 110, { opacity: 1 }],
      [endAt, { y: y + 74 }, quadIn],
      [endAt, { x, tilt, flip: 3, opacity: 0 }],
    ]
    return [`shard${index}`, frames]
  }),
)

/** 點燃炸彈：按鈕收成炸彈、引信燒著 → 領到就炸開，把整個窗炸出來；沒領到就熄火，縮回按鈕 */
export const BOMB_WAY: ResultWayPlan = {
  getGoAt: (replyMs) => Math.max(replyMs, MIN_WAIT_MS),
  wait: (until) =>
    toResultScene(
      gatherButton(KEEP),
      {
        chip: [[GATHER_MS + 10, { opacity: 0 }, step]],
        bomb: [
          [WAIT.bombMs - 1, { opacity: 0, y: 0 }],
          [WAIT.bombMs, { opacity: 1, scale: 0.45, tilt: -16 }, step],
          [WAIT.bombMs + 100, { scale: 1.2, tilt: 8 }, settle],
          [WAIT.bombMs + 190, { scale: 1, tilt: 0 }, sway],
        ],
        spark: [
          [WAIT.sparkMs, { opacity: 0, scale: 0.2, tilt: -40 }],
          [WAIT.sparkMs + 10, { opacity: 1 }],
          [WAIT.sparkMs + 80, { scale: 2, tilt: 20 }, settle],
          [WAIT.sparkMs + 170, { scale: 1, tilt: 0 }, sway],
        ],
      },
      buildTicks(until),
    ),
  open: ({ stampFrom }) =>
    toResultScene(
      DIM_PAGE,
      {
        spark: [
          [40, { scale: 2 }, settle],
          [100, { x: -9, y: 12, scale: 0 }, fall],
        ],
        bomb: [
          [0, { x: 0, y: 0, scale: 1 }],
          [BLAST.crouchMs, { scaleX: 1.22, scaleY: 0.78, tilt: 0 }, settle],
          [BLAST.crouchMs, { y: 5 }, settle],
          [BLAST.topMs, { y: -34, scale: 1.3 }, quadOut],
          [BLAST.topMs, { scaleX: 0.96, scaleY: 1.08, tilt: -12 }, settle],
          [
            BLAST.hitMs,
            { ...RESULT_TO_BAR, scale: 1.6, scaleX: 1, scaleY: 1, tilt: 4 },
            quadIn,
          ],
          [BLAST.hitMs, { opacity: 1 }],
          [BLAST.hitMs + 60, { scale: 2.8, opacity: 0 }],
        ],
      },
      burstBar(BLAST.hitMs, stampFrom),
      burstRays(BLAST.hitMs),
      raiseStage(BLAST.hitMs),
      popCoin(BLAST.hitMs),
      landCoin(BLAST.hitMs),
      SHARD_FRAMES,
    ),
  getOpenTiming: () => ({
    readMs: BLAST.hitMs + 50,
    doneMs:
      BLAST.hitMs + Math.max(REST_MS, ...RESULT_SHARDS.map(({ ms }) => ms)),
  }),
  fail: () =>
    toResultScene(
      {
        spark: [
          [FIZZLE.outMs, { scale: 0, tilt: 30 }, fall],
          [FIZZLE.outMs, { opacity: 0 }, step],
        ],
        bomb: [
          [0, { y: 0, scale: 1 }],
          [FIZZLE.outMs, { scaleX: 1, scaleY: 1, tilt: 0 }, sway],
          [FIZZLE.sagMs, { scaleX: 1.2, scaleY: 0.74, y: 4 }, settle],
          [FIZZLE.openMs, { scale: 0.4 }, fall],
          [FIZZLE.openMs, { opacity: 0 }, step],
        ],
      },
      reopenButton(FIZZLE.openMs),
      shakeCard(FIZZLE.outMs),
      dropToast(FIZZLE.sagMs),
    ),
  getFailTiming: () => ({
    toastMs: FIZZLE.sagMs,
    readyMs: FIZZLE.openMs + REOPEN_READY_MS,
    doneMs: FIZZLE.openMs + REOPEN_READY_MS,
  }),
  rules: {
    wait: `- 按鈕壓一下，左右兩頭往中間收，${WAIT.bombMs} 換成炸彈冒出來，${WAIT.sparkMs} 火花點著
- 之後每 ${WAIT.everyMs} 鼓一下，左右輪流歪，火花跟著一大一小，一直到結果回來`,
    open: `- 火花燒進炸彈 → 炸彈蹲一下、跳起來 → ${BLAST.hitMs} 落在底框的位置炸開
- 底框、金額、人、金幣都從這一下開始，不能提早；底框是左右兩半從中間往外滑開，不是整張拉寬
- ${RESULT_SHARDS.length} 枚小金幣從同一點往外飛，疊在人與底框後面，飛完就不見`,
    fail: `- ${FIZZLE.outMs} 火花熄掉，卡片左右晃；${FIZZLE.sagMs} 炸彈塌下去，同一刻跳提示
- ${FIZZLE.openMs} 縮回去換回按鈕，往兩頭打開；${FIZZLE.openMs + REOPEN_READY_MS} 可以再按`,
  },
}
