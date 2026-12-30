import { TRACK_EASE } from "../../../tracks"
import {
  repeatResultRound,
  RESULT_CURVE,
  toResultScene,
} from "../../ClaimResultDemo/plans/scenes"
import { dropToast } from "../../ClaimResultDemo/plans/shared"
import type {
  ResultFrame,
  ResultFrames,
} from "../../ClaimResultDemo/plans/types"
import { FEATURED_POP_COUNT } from "../constants"
import { DIM_PAGE, leapInPig, PIG_MS, SHAKE_MS, shakeButton } from "./shared"
import type { FeaturedWayPlan } from "./types"
import { range } from "lodash"

const { quadOut, quadIn, step } = TRACK_EASE
const { settle, back, sway } = RESULT_CURVE

/** 按鈕按下去：縮到多小、變多淡、各多久（ms） */
const PRESS = { scale: 0.94, ms: 90, opacity: 0.6, dimMs: 160 }
/** 寶箱冒金幣：多久後開始、隔多久一枚、一枚飛多久（ms） */
const POP = { fromMs: 200, everyMs: 260, ms: 480 }
/** 三枚輪流冒，各往哪裡飛：左右多遠、多高（px） */
const POPS = [
  { from: -8, to: -20, y: -46 },
  { from: 4, to: 14, y: -62 },
  { from: 0, to: 30, y: -40 },
]
/** 掉進小豬的那一枚從寶箱哪裡出來，離金幣原位多遠（px）、多大 */
const CHEST_SPOT = { x: -95.3, y: 18.4, scale: 0.26 }
/** 沒領到：還在半空的金幣多久掉回去、多久跳提示、多久可以再按（ms） */
const FAIL = { dropMs: 160, toastMs: 60, readyMs: 180 }

/** 一枚金幣從寶箱冒出來再掉回去 */
const popOnce = (at: number, index: number): ResultFrame[] => {
  const { from, to, y } = POPS[index]
  return [
    [at - 1, { opacity: 0 }],
    [at, { opacity: 1, x: from, y: 0, scale: 0.7, flip: 0 }, step],
    [at + POP.ms / 2, { y, scale: 1.2 }, quadOut],
    [at + POP.ms, { y: 0, scale: 0.7 }, quadIn],
    [at + POP.ms, { x: to, flip: 2 }],
    [at + POP.ms + 1, { opacity: 0 }, step],
  ]
}

/** 寶箱一枚接一枚往外冒，直到 until */
const popCoins = (until: number): ResultFrames =>
  Object.fromEntries(
    range(FEATURED_POP_COUNT).map((index) => [
      `shard${index}`,
      repeatResultRound(
        POP.fromMs + POP.everyMs * index,
        POP.everyMs * FEATURED_POP_COUNT,
        until,
        (at) => popOnce(at, index),
      ),
    ]),
  )

/** 還在半空的金幣掉回寶箱 */
const dropPops = (): ResultFrames =>
  Object.fromEntries(
    range(FEATURED_POP_COUNT).map((index) => [
      `shard${index}`,
      [
        [FAIL.dropMs, { y: 0 }, quadIn],
        [FAIL.dropMs + 1, { opacity: 0 }, step],
      ] satisfies ResultFrame[],
    ]),
  )

/** 寶箱冒金幣：按鈕只變淡，寶箱一枚一枚往外冒 → 領到就跳出一枚掉進小豬；沒領到就停下來，按鈕搖兩下 */
export const CHEST_WAY: FeaturedWayPlan = {
  isCarried: true,
  getGoAt: (replyMs) => Math.max(replyMs, POP.fromMs),
  wait: (until) =>
    toResultScene(
      {
        button: [
          [0, { opacity: 1, scale: 1 }],
          [PRESS.ms, { scale: PRESS.scale }, settle],
          [PRESS.dimMs, { opacity: PRESS.opacity }],
        ],
      },
      popCoins(until),
    ),
  open: () =>
    toResultScene(DIM_PAGE, dropPops(), {
      popCoin: [
        [0, { opacity: 1, ...CHEST_SPOT }, step],
        ...leapInPig({
          fromMs: 0,
          from: { x: CHEST_SPOT.x, flip: 0 },
          y: CHEST_SPOT.y,
          turns: 4,
        }),
      ],
    }),
  fail: () =>
    toResultScene(
      dropPops(),
      dropToast(FAIL.toastMs),
      {
        button: [
          [FAIL.readyMs, { opacity: 1 }],
          [FAIL.readyMs, { scale: 1 }, back],
        ],
      },
      shakeButton(FAIL.readyMs),
    ),
  getFailTiming: () => ({
    toastMs: FAIL.toastMs,
    readyMs: FAIL.readyMs,
    doneMs: FAIL.readyMs + SHAKE_MS,
  }),
  rules: {
    wait: `- 按鈕縮到 ${PRESS.scale}、${PRESS.dimMs} 變淡到 ${PRESS.opacity}，不變形
- ${POP.fromMs} 起寶箱往外冒金幣，每 ${POP.everyMs} 一枚，三枚輪流，一枚飛 ${POP.ms} 掉回箱子`,
    open: `- 接上的那一刻同時打開一鍵領取的窗，窗的時間表不改；寶箱跳出一枚金幣，從等級牌的下面彎過去，在窗打開後 ${PIG_MS} 掉進小豬，就是第一關那一枚
- 窗原本從等級牌掉下來的第一枚不畫，換成這一枚；第二關起照原本的
- 還在半空的小金幣 ${FAIL.dropMs} 掉回寶箱`,
    fail: `- 還在半空的小金幣 ${FAIL.dropMs} 掉回寶箱，不再冒
- 按鈕 ${FAIL.readyMs} 變回原本的顏色就能再按，接著左右搖兩下（${SHAKE_MS}）
- 畫面全程不壓暗`,
  },
}
