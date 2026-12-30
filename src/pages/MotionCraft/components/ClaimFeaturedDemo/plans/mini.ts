import { TRACK_EASE } from "../../../tracks"
import { DOTS, eachDot, KEEP } from "../../ClaimResultDemo/plans/mini"
import {
  repeatResultRound,
  RESULT_CURVE,
  toResultScene,
} from "../../ClaimResultDemo/plans/scenes"
import {
  dropToast,
  GATHER_MS,
  gatherButton,
  REOPEN_READY_MS,
  reopenButton,
} from "../../ClaimResultDemo/plans/shared"
import { DIM_PAGE, PIG_MS, SHAKE_MS, shakeButton } from "./shared"
import type { FeaturedWayPlan } from "./types"

const { step, quadIn, quadOut } = TRACK_EASE
const { settle, rise, fall, sway } = RESULT_CURVE

/** 三個點：哪一刻冒出來、多久站好、出來了至少待到哪一刻（ms） */
const WAIT = { popMs: 280, popInMs: 110, untilMs: 480 }
/** 三個點從哪一刻開始跳（ms） */
const HOP_MS = WAIT.popMs + WAIT.popInMs + 30

/**
 * 領到之後的時刻（ms）：
 * hitMs → 小豬冒上來，頂到小鈕
 * edgeMs → 翻到側面，換成等級牌
 * flatMs → 等級牌翻正
 * handMs → 飛到定位，換成窗自己的等級牌
 **/
const TOSS = { hitMs: 130, edgeMs: 184, flatMs: 252, handMs: 270 }
/** 等級牌的原位離小鈕的原位多遠（px） */
const LEVEL_SPOT = { x: 12, y: -100 }
/** 翻到側面那一刻，小鈕跟等級牌都是多寬（px） */
const EDGE_WIDTH = 92
/** 被頂到之前往下沉多少（px） */
const SINK_Y = 11
/** 飛的路上歪幾度 */
const TILT = -7
/** 窗自己的等級牌在 handMs 那一刻的樣子 */
const LEVEL_POSE = { y: -8, tilt: 3 }

/** 沒領到：小鈕哪一刻開始打開、哪一刻跳提示（ms） */
const FAIL = { backMs: 40, toastMs: 60 }
/** 沒領到：多久可以再按（ms） */
const READY_MS = FAIL.backMs + REOPEN_READY_MS

/** 縮成小鈕：等的時候裝著三個點；領到就被小豬頂上去，翻面變成第一關的等級牌；沒領到就打開回按鈕 */
export const MINI_WAY: FeaturedWayPlan = {
  isCarried: false,
  getGoAt: (replyMs) =>
    Math.max(replyMs, replyMs <= WAIT.popMs ? GATHER_MS : WAIT.untilMs),
  wait: (until) =>
    toResultScene(
      gatherButton(KEEP),
      {
        chip: [[GATHER_MS + 90, { scaleY: 1 }, sway]],
        dots: [
          [WAIT.popMs, { opacity: 0, scale: 0.3 }],
          [WAIT.popMs + 50, { opacity: 1 }],
          [WAIT.popMs + WAIT.popInMs, { scale: 1 }, settle],
        ],
      },
      eachDot(() => [[0, { x: 0 }]]),
      eachDot((index) =>
        repeatResultRound(
          HOP_MS + DOTS.lagMs * index,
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
  open: () =>
    toResultScene(
      DIM_PAGE,
      eachDot((index) => [
        [TOSS.hitMs - 25, { x: DOTS.gap * (1 - index), y: 0 }, sway],
      ]),
      {
        dots: [[TOSS.hitMs, { opacity: 0, scale: 0.4 }, sway]],
        chip: [
          [0, { x: 0, y: 0, tilt: 0, flip: 0 }],
          [TOSS.hitMs, { y: SINK_Y, scaleX: 1.14, scaleY: 0.74 }, sway],
          [TOSS.hitMs, { x: 0, tilt: 0, flip: 0 }],
          [TOSS.edgeMs, { scaleX: EDGE_WIDTH / (KEEP * 2) }],
          [TOSS.edgeMs, { scaleY: 1.1 }, settle],
          [TOSS.edgeMs, { tilt: TILT }],
          [TOSS.edgeMs, { flip: 0.5 }, quadIn],
          [TOSS.edgeMs, { opacity: 0 }, step],
          [TOSS.handMs, { x: LEVEL_SPOT.x }],
          [TOSS.handMs, { y: LEVEL_SPOT.y + LEVEL_POSE.y }, quadOut],
        ],
        bar: [
          [TOSS.edgeMs - 1, { opacity: 0 }],
          [TOSS.hitMs, { x: -LEVEL_SPOT.x, y: SINK_Y - LEVEL_SPOT.y }],
          [TOSS.edgeMs, { opacity: 1 }, step],
          [TOSS.edgeMs, { scaleX: EDGE_WIDTH / 112, tilt: TILT, flip: -0.5 }],
          [TOSS.flatMs, { scaleX: 1 }, settle],
          [TOSS.flatMs, { flip: 0 }, quadOut],
          [TOSS.handMs, { x: 0 }],
          [TOSS.handMs, { y: LEVEL_POSE.y }, quadOut],
          [TOSS.handMs, { tilt: LEVEL_POSE.tilt }, sway],
          [TOSS.handMs, { opacity: 0 }, step],
        ],
        window: [
          [0, { opacity: 0 }],
          [TOSS.handMs, { opacity: 1 }, step],
        ],
      },
    ),
  fail: () =>
    toResultScene(
      {
        dots: [[FAIL.backMs, { opacity: 0, scale: 0.4 }, sway]],
        chip: [[FAIL.backMs, { scaleX: 1.08, scaleY: 0.8 }, sway]],
      },
      reopenButton(FAIL.backMs),
      shakeButton(READY_MS),
      dropToast(FAIL.toastMs),
    ),
  getFailTiming: () => ({
    toastMs: FAIL.toastMs,
    readyMs: READY_MS,
    doneMs: READY_MS + SHAKE_MS,
  }),
  rules: {
    wait: `- 按鈕壓一下，字不見，左右兩頭往中間縮，${GATHER_MS} 縮成 ${KEEP * 2}px 寬的小鈕
- ${WAIT.popMs} 還沒回來，小鈕裡才冒出三個點，${HOP_MS} 開始輪流跳，一輪 ${DOTS.everyMs}，一個比一個晚 ${DOTS.lagMs}，一直到結果回來
- ${WAIT.popMs} 以前回來的不出三個點，直接接下去；${WAIT.popMs}～${WAIT.untilMs} 回來的等到 ${WAIT.untilMs}，三個點才不會閃一下就不見`,
    open: `- 接上的那一刻同時打開一鍵領取的窗，窗的時間表不改
- 三個點往中間併、不見，小鈕往下沉一點、壓扁；${TOSS.hitMs} 小豬剛好冒到它下面，把它頂上去
- 小鈕一邊往上飛一邊變寬、翻面，${TOSS.edgeMs} 翻到側面、${EDGE_WIDTH}px 寬時換成第一關的等級牌，${TOSS.flatMs} 翻正
- ${TOSS.handMs} 飛到等級牌的位置，換成窗自己的那一塊，兩塊在這一刻的位置、大小、角度都一樣；窗自己的等級牌在這之前不畫
- 這一段要跟窗同一刻起跑：等窗畫出來再一起播。各播各的，慢的手機上兩塊牌會差好幾 px，換的那一下看得出抖
- 之後照窗原本的：牌後面掉出第一枚金幣，${PIG_MS} 掉進小豬
- 原本的按鈕不用亮回來，它已經變成等級牌`,
    fail: `- 三個點不見，小鈕往兩頭打開，字回來；${FAIL.toastMs} 就跳提示，不等按鈕打開
- ${READY_MS} 換回原本的按鈕，這一刻就能再按；接著按鈕自己左右搖兩下（${SHAKE_MS}），搖的時候按下去就直接開始下一次
- 只搖按鈕，卡片不動；畫面全程不壓暗`,
  },
}
