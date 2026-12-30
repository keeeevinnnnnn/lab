import { TRACK_EASE } from "../../../tracks"
import { RESULT_BTN_SPOT, RESULT_DOT_COUNT } from "../constants"
import { repeatResultRound, RESULT_CURVE, toResultScene } from "./scenes"
import {
  DIM_PAGE,
  dropToast,
  GATHER_MS,
  gatherButton,
  getBarPush,
  hitBar,
  landCoin,
  openRays,
  popCoin,
  raiseStage,
  REOPEN_READY_MS,
  reopenButton,
  REST_MS,
  shakeCard,
  stampAmount,
} from "./shared"
import type { ResultFrames, ResultWayPlan } from "./types"
import { range } from "lodash"

const { step, quadIn, quadOut } = TRACK_EASE
const { settle, rise, fall, sway } = RESULT_CURVE

/** 按鈕縮完後每一半還露多少（px） */
export const KEEP = 30
/** 三個點：從哪一刻開始跳、一輪多久、一個比一個晚多久（ms）、跳多高（px）、隔多開（px） */
export const DOTS = { fromMs: 280, everyMs: 820, lagMs: 110, y: -6, gap: 11 }
/** 領到：蹲下、翻到側面換成底框、底框打開、金額蓋到底的時刻（ms） */
const TURN = { crouchMs: 70, edgeMs: 130, openMs: 215, hitMs: 335 }
/** 翻到側面時離原位多高（px） */
const TURN_Y = -26
/** 結果再快也要等多久（ms） */
const MIN_WAIT_MS = 620
/** 沒領到：按鈕開始打開的時刻（ms） */
const BACK_MS = 80

/** 三個點各自的樣子 */
export const eachDot = (
  build: (index: number) => ResultFrames[`dot${number}`],
) =>
  Object.fromEntries(
    range(RESULT_DOT_COUNT).map((index) => [`dot${index}`, build(index)]),
  ) as ResultFrames

/** 縮成小鈕：按鈕縮小，三個點輪流跳 → 領到就跳起來翻面，打開成底框，金額蓋下去；沒領到就打開回按鈕 */
export const MINI_WAY: ResultWayPlan = {
  getGoAt: (replyMs) => Math.max(replyMs, MIN_WAIT_MS),
  wait: (until) =>
    toResultScene(
      gatherButton(KEEP),
      {
        chip: [[GATHER_MS + 90, { scaleY: 1 }, sway]],
        dots: [
          [GATHER_MS - 20, { opacity: 0, scale: 0.3 }],
          [GATHER_MS + 30, { opacity: 1 }],
          [GATHER_MS + 90, { scale: 1 }, settle],
        ],
      },
      eachDot(() => [[0, { x: 0 }]]),
      eachDot((index) =>
        repeatResultRound(
          DOTS.fromMs + DOTS.lagMs * index,
          DOTS.everyMs,
          until,
          (at) => [
            [at, { y: 0 }],
            [at + 140, { y: DOTS.y }, rise],
            [at + 280, { y: 0 }, fall],
          ],
        ),
      ),
    ),
  open: ({ stampFrom }) =>
    toResultScene(
      DIM_PAGE,
      eachDot((index) => [
        [TURN.crouchMs, { x: DOTS.gap * (1 - index), y: 0 }, sway],
      ]),
      {
        dots: [
          [TURN.crouchMs, { opacity: 1, scale: 1.3 }, sway],
          [TURN.crouchMs + 30, { opacity: 0, scale: 0.4 }],
        ],
        chip: [
          [0, { y: 0, flip: 0 }],
          [TURN.crouchMs, { y: 3, scaleX: 1.12, scaleY: 0.76 }, settle],
          [TURN.crouchMs, { flip: 0 }],
          [TURN.edgeMs, { y: TURN_Y, scaleX: 1, scaleY: 1.1 }, quadOut],
          [TURN.edgeMs, { flip: 0.5 }, quadIn],
          [TURN.edgeMs, { opacity: 0 }, step],
        ],
        bar: [
          [TURN.edgeMs - 1, { opacity: 0 }],
          [
            TURN.edgeMs,
            {
              opacity: 1,
              x: RESULT_BTN_SPOT.x,
              y: RESULT_BTN_SPOT.y + TURN_Y,
              scaleY: 0.72,
              flip: -0.5,
            },
            step,
          ],
          [TURN.edgeMs + 80, { flip: 0 }, quadOut],
          [TURN.openMs, { x: 0, scaleX: 1.05, scaleY: 1 }, settle],
          [TURN.openMs, { y: 0 }, quadIn],
          [TURN.openMs + 60, { scaleX: 1 }, sway],
        ],
        barLeft: [
          [TURN.edgeMs, { x: getBarPush(KEEP) }],
          [TURN.openMs, { x: 0 }, settle],
        ],
        barRight: [
          [TURN.edgeMs, { x: -getBarPush(KEEP) }],
          [TURN.openMs, { x: 0 }, settle],
        ],
      },
      stampAmount(stampFrom, TURN.hitMs),
      hitBar(TURN.hitMs),
      raiseStage(TURN.hitMs),
      openRays(TURN.hitMs),
      popCoin(TURN.hitMs),
      landCoin(TURN.hitMs),
    ),
  getOpenTiming: () => ({ readMs: TURN.hitMs, doneMs: TURN.hitMs + REST_MS }),
  fail: () =>
    toResultScene(
      {
        dots: [[BACK_MS, { opacity: 0, scale: 0.4 }, sway]],
        chip: [[BACK_MS, { scaleX: 1.08, scaleY: 0.8 }, sway]],
      },
      reopenButton(BACK_MS),
      shakeCard(0),
      dropToast(BACK_MS),
    ),
  getFailTiming: () => ({
    toastMs: BACK_MS,
    readyMs: BACK_MS + REOPEN_READY_MS,
    doneMs: BACK_MS + REOPEN_READY_MS,
  }),
  rules: {
    wait: `- 按鈕壓一下，字不見，左右兩頭往中間縮，${GATHER_MS} 縮成 ${KEEP * 2}px 寬的小鈕
- 裡面三個點輪流跳，一輪 ${DOTS.everyMs}，一個比一個晚 ${DOTS.lagMs}，一直到結果回來`,
    open: `- 三個點往中間併，小鈕蹲一下 → 跳起來翻面，${TURN.edgeMs} 翻到側面時換成底框 → 一邊翻正一邊往兩頭打開，${TURN.openMs} 落到定稿位置與大小
- 底框是左右兩半從中間往外滑開，不是整張拉寬
- 金額在 ${TURN.hitMs} 蓋到底，底框被壓扁；人和金幣都從這一下開始往上，不能提早`,
    fail: `- 三個點不見，卡片左右晃；${BACK_MS} 小鈕往兩頭打開，字回來，同一刻跳提示
- ${BACK_MS + REOPEN_READY_MS} 可以再按`,
  },
}
