import { RESULT_BTN_SPOT } from "../constants"
import { repeatResultRound, RESULT_CURVE, toResultScene } from "./scenes"
import {
  DIM_PAGE,
  dropToast,
  hitBar,
  landCoin,
  openRays,
  popCoin,
  raiseStage,
  REST_MS,
  SHAKE_MS,
  shakeCard,
  stampAmount,
} from "./shared"
import type { ResultWayPlan } from "./types"

const { settle, back, rise, fall, sway } = RESULT_CURVE

/** 按下去：縮到多小、變多淡、各多久（ms） */
const PRESS = { scale: 0.94, ms: 90, opacity: 0.72, dimMs: 160 }
/** 等多久還沒回來，金幣堆才開始跳；一輪多久（ms） */
const HOP = { fromMs: 350, everyMs: 900 }
/** 底框長到定稿大小、按鈕不見、金額蓋到底的時刻（ms） */
const GROW = { ms: 130, buttonMs: 60, hitMs: 230 }
/** 沒領到：按鈕多久彈回來（ms） */
const BACK_MS = 220

/** 現在這版：按鈕變淡等結果 → 領到才長成底框 */
export const NOW_WAY: ResultWayPlan = {
  getGoAt: (replyMs) => Math.max(replyMs, PRESS.dimMs),
  wait: (until) =>
    toResultScene({
      button: [
        [0, { scale: 1, opacity: 1 }],
        [PRESS.ms, { scale: PRESS.scale }, settle],
        [PRESS.dimMs, { opacity: PRESS.opacity }],
      ],
      stack: repeatResultRound(HOP.fromMs, HOP.everyMs, until, (at) => [
        [at, { y: 0, scaleY: 1 }],
        [at + 150, { y: -8, scaleY: 1.08 }, rise],
        [at + 300, { y: 0, scaleY: 0.9 }, fall],
        [at + 390, { scaleY: 1 }, sway],
      ]),
    }),
  open: ({ stampFrom }) =>
    toResultScene(
      DIM_PAGE,
      {
        stack: [[120, { y: 0, scaleY: 1 }, sway]],
        button: [
          [0, { x: 0, y: 0 }],
          [GROW.buttonMs, { x: -7, y: 11, scale: 1.25 }, settle],
          [GROW.buttonMs, { opacity: 0 }],
        ],
        bar: [
          [0, { opacity: 0, ...RESULT_BTN_SPOT }],
          [20, { opacity: 1 }],
          [GROW.ms, { x: 0, y: 0, scaleX: 1.04, scaleY: 1 }, settle],
          [GROW.ms + 80, { scaleX: 1 }, sway],
        ],
      },
      stampAmount(stampFrom, GROW.hitMs),
      hitBar(GROW.hitMs),
      raiseStage(GROW.hitMs),
      openRays(GROW.hitMs),
      popCoin(GROW.hitMs),
      landCoin(GROW.hitMs),
    ),
  getOpenTiming: () => ({ readMs: GROW.hitMs, doneMs: GROW.hitMs + REST_MS }),
  fail: () =>
    toResultScene(
      {
        stack: [[120, { y: 0, scaleY: 1 }, sway]],
        button: [
          [120, { opacity: 1 }],
          [BACK_MS, { scale: 1 }, back],
        ],
      },
      shakeCard(0),
      dropToast(1),
    ),
  getFailTiming: () => ({ toastMs: 0, readyMs: SHAKE_MS, doneMs: SHAKE_MS }),
  rules: {
    wait: `- 按鈕縮到 ${PRESS.scale}、變淡到 ${PRESS.opacity}，維持到結果回來
- 等超過 ${HOP.fromMs}：卡片上的金幣堆每 ${HOP.everyMs} 跳一下`,
    open: `- 底框從按鈕的位置與大小撐開，${GROW.ms} 長到定稿大小，按鈕在前 ${GROW.buttonMs} 不見
- 金額在 ${GROW.hitMs} 蓋到底，底框被壓扁；人和金幣都從這一下開始往上，不能提早`,
    fail: `- 按鈕彈回來，卡片左右晃，同一刻跳提示`,
  },
}
