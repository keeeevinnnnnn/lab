import { readTrack, TRACK_EASE } from "../../../tracks"
import { CLAIM_LEAVE_Y } from "../../ClaimBankDemo/components/ClaimAllWindow/plans"
import { RESULT_CURVE, toResultScene } from "../../ClaimResultDemo/plans/scenes"
import type {
  ResultFrame,
  ResultFrames,
  ResultScene,
} from "../../ClaimResultDemo/plans/types"
import { range } from "lodash"

const { step, quadOut, quadIn } = TRACK_EASE
const { settle, sway, fall } = RESULT_CURVE

/** 窗打開後第幾毫秒，第一關的金幣掉進小豬；跟一鍵領取的窗同一刻 */
export const PIG_MS = 500
/** 領到之後，金幣這一層全部播完（ms） */
export const FEATURED_OPEN_MS = PIG_MS + 20
/** 掉進小豬時離金幣原位多遠（px）、多大，整枚被豬背擋住 */
export const PIG_SPOT = { x: 38.7, y: 74.4, scale: 0.645 }
/** 跳起來的最高點：離金幣原位多高（px）、多大；留在等級牌的下面，整路都看得到 */
const PEAK = { y: -46, scale: 0.8 }

/** 領到：畫面壓暗 */
export const DIM_PAGE: ResultFrames = {
  mask: [
    [0, { opacity: 0 }],
    [200, { opacity: 1 }],
  ],
}

/** 沒領到：按鈕左右搖的位移（px） */
const SHAKE_XS = [0, -5, 4.5, -3, 1.8, 0]
/** 沒領到：按鈕左右搖多久（ms） */
export const SHAKE_MS = 240

/** 沒領到：按鈕從 at 那一刻起左右搖兩下 */
export const shakeButton = (at: number): ResultFrames => ({
  button: SHAKE_XS.map((x, index) => [
    at + (SHAKE_MS * index) / (SHAKE_XS.length - 1),
    { x },
    sway,
  ]),
})

type DropOptions = {
  /** 哪一刻起飛（ms） */
  fromMs: number
  /** 起飛時離金幣原位左右多遠（px）、翻了幾個半圈 */
  from: { x: number; flip: number }
  /** 最高點：哪一刻（ms）、離原位多高（px）、多大 */
  top: { ms: number; y: number; scale: number }
  /** 路上再翻幾個半圈，掉進小豬時正面朝前 */
  turns: number
}

/** 飛到最高點 → 掉進小豬 → 被豬背擋住就收掉 */
export const dropInPig = ({
  fromMs,
  from,
  top,
  turns,
}: DropOptions): ResultFrame[] => [
  [fromMs, from],
  [top.ms, { y: top.y, scale: top.scale }, quadOut],
  [PIG_MS, { y: PIG_SPOT.y, scale: PIG_SPOT.scale }, quadIn],
  [PIG_MS, { x: PIG_SPOT.x }, sway],
  [PIG_MS, { flip: Math.ceil(from.flip + turns) }],
  [PIG_MS + 2, { opacity: 0 }, step],
]

/** 從離原位 y 的高度跳起來，再掉進小豬；往上與往下像同一個地心引力 */
export const leapInPig = ({
  y,
  ...options
}: Omit<DropOptions, "top"> & { y: number }) => {
  const up = Math.sqrt(y - PEAK.y)
  const down = Math.sqrt(PIG_SPOT.y - PEAK.y)
  const ms = options.fromMs + ((PIG_MS - options.fromMs) * up) / (up + down)
  return dropInPig({ ...options, top: { ms, ...PEAK } })
}

/** 窗離開時金幣還在半空，多久淡掉（ms） */
export const FEATURED_HIDE_COIN_MS = 40
/** 窗離開時還在半空的金幣淡掉 */
export const FEATURED_HIDE_COIN = toResultScene({
  coin: [[FEATURED_HIDE_COIN_MS, { opacity: 0 }]],
  popCoin: [[FEATURED_HIDE_COIN_MS, { opacity: 0 }]],
})

/** 窗的下緣原本在手機的哪裡、升過哪個高度就露出卡片列（px） */
const [WINDOW_BOTTOM, CARD_ROW_Y] = [530, 296]
/** 領完的卡沉下去：往下多遠（px）、一共多久、多久後開始淡、多久淡完（ms） */
const SINK = { y: 28, ms: 450, fadeFromMs: 120, fadeMs: 300 }
/** 後面的卡補上來：晚多久開始、補多久（ms）、從多遠補過來（px） */
const FILL = { lagMs: 220, ms: 500, x: 258 }
/** 全部領完時，已領的卡原地出現：等領完的卡淡完才開始、多久（ms）、從多大開始 */
const DONE = { lagMs: SINK.fadeFromMs + SINK.fadeMs, ms: 400, scale: 0.94 }

/** 窗現在往上走了多遠 */
const readLeave = readTrack(CLAIM_LEAVE_Y)
/** 按 Confirm 之後多久，窗的下緣升過卡片列（ms） */
const ROW_MS =
  range(0, 400, 2).find((ms) => WINDOW_BOTTOM + readLeave(ms) <= CARD_ROW_Y) ??
  400

/** 按 Confirm 之後多久全部停好（ms） */
export const FEATURED_LEAVE_MS =
  ROW_MS + Math.max(FILL.lagMs + FILL.ms, DONE.lagMs + DONE.ms)

/** 按 Confirm：窗往上離開，升過卡片列時領完的卡沉下去，後面的卡補上來 */
export const buildFeaturedLeave = (isAllDone: boolean): ResultScene => {
  const [fillAt, doneAt] = [ROW_MS + FILL.lagMs, ROW_MS + DONE.lagMs]
  const fill: ResultFrame[] = [
    [fillAt - 1, { opacity: 0 }],
    [fillAt, { opacity: 1, x: FILL.x }, step],
    [fillAt + FILL.ms, { x: 0 }, settle],
  ]
  const appear: ResultFrame[] = [
    [doneAt, { opacity: 0, scale: DONE.scale }],
    [doneAt + 300, { opacity: 1 }],
    [doneAt + DONE.ms, { scale: 1 }, settle],
  ]
  return toResultScene({
    mask: [
      [100, { opacity: 1 }],
      [350, { opacity: 0 }],
    ],
    card: [
      [ROW_MS, { y: 0 }],
      [ROW_MS + SINK.ms, { y: SINK.y }, fall],
      [ROW_MS + SINK.fadeFromMs, { opacity: 1 }],
      [ROW_MS + SINK.fadeFromMs + SINK.fadeMs, { opacity: 0 }],
    ],
    next: isAllDone ? appear : fill,
  })
}
