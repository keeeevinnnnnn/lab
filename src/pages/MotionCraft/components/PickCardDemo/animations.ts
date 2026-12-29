import {
  createTrackPlayer,
  TRACK_EASE,
  type TrackKey,
  type TrackPlayer,
} from "../../tracks"
import { playSumMarks } from "../PickSumDemo/playMarks"
import {
  PICK_BONUS_ROLL,
  PICK_COUNTS,
  PICK_ROLL_STEPS,
  type PickResult,
  type PickSide,
} from "./constants"
import { PICK_CLOSE_MS } from "./plans/common"
import type { PickCardMotion, PickPlan } from "./plans/types"
import { playPickResult } from "./playResult"
import { getPickRollKeys, getPickUnit, playPickRoll } from "./playRoll"

/** 登記一個動畫 */
type Track = (animation: Animation) => void

/** 在手機畫面上建立一段動畫 */
export type PickBuild = (stage: HTMLElement, track: Track) => void

/** 換窗：舊的收掉，新的彈出來（ms） */
const SWAP_AT = 100
/** 射光亮起的時刻（ms） */
const LIGHT_AT = 450
/** 牌、數字、CONFIRM 一起出場的時刻（ms） */
const DEAL_AT = 800
/** 倒數開始的時刻（ms） */
const COUNT_AT = 2400
/** 倒數一個數字多久（ms） */
const COUNT_MS = 330
/** 倒數完、可以選牌的時刻（ms） */
export const PICK_READY_MS = COUNT_AT + COUNT_MS * PICK_COUNTS.length
/** 可以選牌之後，射光淡掉要多久（ms） */
const LIGHT_OFF_MS = 400
/** 可以選牌之後，右上角關閉淡掉要多久（ms） */
const CLOSE_OFF_MS = 200
/** 開場全部播完（ms） */
export const PICK_OPENING_MS = PICK_READY_MS + LIGHT_OFF_MS
/** 選中那一張脹一下要多久（ms） */
export const PICK_POP_MS = 350

/** 牌剛好拿起來時：往上多少（px）、放大多少、影子往下多少（px） */
export const PICK_LIFT = { y: 20, scale: 0.1, shadow: 12 }
/** 翻面時離眼睛多遠（px），越近越斜 */
export const PICK_DEPTH = 800

const { out, inOut, backOut } = TRACK_EASE

/** 選牌窗開場：換窗 → 射光 → 牌 & 數字 & 說明 → 倒數 3 2 1 */
export const buildPickOpening: PickBuild = (stage, track) => {
  const unit = getPickUnit(stage)
  const play = createTrackPlayer({ stage, endAt: PICK_OPENING_MS, track })
  /** 從某一刻開始出現 */
  const show = (at: number, ms: number, ease = out): TrackKey[] => [
    [at, 0],
    [at + ms, 1, ease],
  ]
  /** 從某一刻開始變成原本的大小 */
  const grow = (from: number, at: number, ms: number): TrackKey[] => [
    [at, from],
    [at + ms, 1, backOut],
  ]
  /** 從某一刻開始往上浮到原位 */
  const rise = (
    from: number,
    at: number,
    ms: number,
    ease = out,
  ): TrackKey[] => [
    [at, from * unit],
    [at + ms, 0, ease],
  ]

  play(
    "[data-window='entry']",
    {
      opacity: [
        [0, 1],
        [200, 0, inOut],
      ],
      scale: [
        [0, 1],
        [200, 0.5, inOut],
      ],
    },
    ({ opacity, scale }) => ({ opacity, transform: `scale(${scale})` }),
  )
  play(
    "[data-window='table']",
    {
      opacity: show(SWAP_AT, 300, backOut),
      scale: grow(0.5, SWAP_AT, 300),
    },
    ({ opacity, scale }) => ({ opacity, transform: `scale(${scale})` }),
  )
  play(
    ".pickTable-closeWrap",
    {
      opacity: [
        ...show(LIGHT_AT, 300),
        [PICK_READY_MS, 1],
        [PICK_READY_MS + CLOSE_OFF_MS, 0, out],
      ],
    },
    (value) => value,
  )
  play(
    ".pickTable-light",
    {
      opacity: [
        ...show(LIGHT_AT, 400),
        [PICK_READY_MS, 1],
        [PICK_OPENING_MS, 0, out],
      ],
      bright: [
        [LIGHT_AT, 1.5],
        [LIGHT_AT + 400, 1, out],
      ],
    },
    ({ opacity, bright }) => ({ opacity, filter: `brightness(${bright})` }),
  )
  play(
    ".pickTable-card",
    { opacity: show(DEAL_AT, 450), y: rise(24, DEAL_AT, 450) },
    ({ opacity, y }) => ({ opacity, transform: `translateY(${y}px)` }),
  )
  play(
    ".pickTable-value",
    { opacity: show(DEAL_AT, 400, backOut), scale: grow(0.4, DEAL_AT, 400) },
    ({ opacity, scale }) => ({ opacity, transform: `scale(${scale})` }),
  )
  playPickRoll(
    play,
    ".pickTable-value--bonus",
    getPickRollKeys(DEAL_AT, 0),
    PICK_BONUS_ROLL.length,
  )
  playPickRoll(
    play,
    ".pickTable-value--boost",
    getPickRollKeys(DEAL_AT, 0),
    PICK_ROLL_STEPS + 1,
  )
  play(
    ".pickTable-choose",
    { opacity: show(DEAL_AT, 300), y: rise(10, DEAL_AT, 300) },
    ({ opacity, y }) => ({ opacity, transform: `translateY(${y}px)` }),
  )
  play(
    ".pickTable-confirmWrap",
    {
      opacity: show(DEAL_AT, 300, backOut),
      y: rise(10, DEAL_AT, 300, backOut),
      scale: grow(0.6, DEAL_AT, 300),
    },
    ({ opacity, y, scale }) => ({
      opacity,
      transform: `translateY(${y}px) scale(${scale})`,
    }),
  )
  play(
    ".pickTable-ready",
    {
      opacity: [
        [DEAL_AT, 0],
        [DEAL_AT + 300, 1, backOut],
        [COUNT_AT - 400, 1],
        [COUNT_AT, 0, TRACK_EASE.quadIn],
      ],
      scale: grow(0.8, DEAL_AT, 300),
    },
    ({ opacity, scale }) => ({ opacity, transform: `scale(${scale})` }),
  )
  PICK_COUNTS.forEach((count, index) => {
    const at = COUNT_AT + COUNT_MS * index
    const [inAt, holdAt, outAt] = [0.2, 0.75, 1].map((p) => at + COUNT_MS * p)
    play(
      `.pickTable-count--${count}`,
      {
        opacity: [
          [at, 0],
          [inAt, 1, out],
          [holdAt, 1],
          [outAt, 0, out],
        ],
        scale: [
          [at, 1.8],
          [inAt, 1, out],
          [holdAt, 1],
          [outAt, 0.6, out],
        ],
      },
      ({ opacity, scale }) => ({ opacity, transform: `scale(${scale})` }),
    )
  })
}

/** 選了一張：那一張脹一下 */
export const buildPickPop =
  (side: PickSide): PickBuild =>
  (stage, track) => {
    const play = createTrackPlayer({ stage, endAt: PICK_POP_MS, track })
    play(
      `[data-side="${side}"] .pickTable-body`,
      {
        scale: [
          [0, 1],
          [PICK_POP_MS / 2, 1.1, out],
          [PICK_POP_MS, 1, out],
        ],
      },
      ({ scale }) => ({ transform: `scale(${scale})` }),
    )
  }

/** 一張牌照時間表動：整張走位 → 離開桌面 & 影子 → 翻面 → 變暗 */
const playCard = (
  play: TrackPlayer,
  stage: HTMLElement,
  name: "mine" | "other",
  { x, y, scale, tilt, angle, lift, shade }: PickCardMotion,
  isFrameStill = false,
) => {
  const unit = getPickUnit(stage)
  const card = `.pickTable-card--${name}`
  const { side } = stage.querySelector<HTMLElement>(card)?.dataset ?? {}
  /** 往中間是往右還是往左 */
  const inward = side === "right" ? -1 : 1
  /** 自己選右邊那張時，兩張歪的方向都相反 */
  const lean = (name === "mine") === (side === "right") ? -1 : 1
  /** 離開桌面多高 */
  const raise = (value: number) =>
    `translateY(${-PICK_LIFT.y * value * unit}px) scale(${1 + PICK_LIFT.scale * value})`

  play(`${card} .pickTable-body`, { x, y, scale, tilt }, (value) => ({
    transform: `translate(${value.x * inward * unit}px, ${value.y * unit}px) rotate(${value.tilt * lean}deg) scale(${value.scale})`,
  }))
  play(`${card} .pickTable-lift`, { lift }, (value) => ({
    transform: raise(value.lift),
  }))
  play(`${card} .pickTable-flip`, { angle }, (value) => ({
    transform: `rotateY(${value.angle}deg)`,
  }))
  // 側面朝前的時候，影子也變窄
  play(`${card} .pickTable-shadow`, { lift, angle }, (value) => ({
    opacity: Math.min(value.lift, 1),
    transform: `translateY(${PICK_LIFT.shadow * value.lift * unit}px) scaleX(${0.3 + 0.7 * Math.abs(Math.cos((value.angle * Math.PI) / 180))})`,
  }))
  play(`${card} .pickTable-shade`, { opacity: shade }, (value) => value)
  if (isFrameStill) return
  // 底框 & 變暗的那一層跟牌同一張，一起提起來翻
  play(
    `${card} .pickTable-frame--${name}, ${card} .pickTable-shade`,
    { lift, angle },
    (value) => ({
      transform: `${raise(value.lift)} perspective(${PICK_DEPTH * unit}px) rotateY(${value.angle}deg)`,
    }),
  )
}

/** 關窗：窗縮小淡掉 & 後面變亮 */
const playClose = (play: TrackPlayer, at: number) => {
  play(
    "[data-window]",
    {
      opacity: [
        [at, 1],
        [at + PICK_CLOSE_MS, 0, inOut],
      ],
      scale: [
        [at, 1],
        [at + PICK_CLOSE_MS, 0.5, inOut],
      ],
    },
    ({ opacity, scale }) => ({ opacity, transform: `scale(${scale})` }),
  )
  play(
    ".pickPhone-mask",
    {
      opacity: [
        [at, 0.5],
        [at + PICK_CLOSE_MS, 0, out],
      ],
    },
    (value) => value,
  )
}

/** 按下 CONFIRM 之後：兩張牌 → 出現結果；沒領到就關窗 & 跳提示 */
export const buildPickReveal =
  (plan: PickPlan, result: PickResult): PickBuild =>
  (stage, track) => {
    const { zoom, dark, shake, late, isFrameStill, endAt } = plan
    const unit = getPickUnit(stage)
    const play = createTrackPlayer({ stage, endAt, track })
    playCard(play, stage, "mine", plan.mine, isFrameStill)
    playCard(play, stage, "other", plan.other, isFrameStill)
    // 兩張牌一起放大 & 旁邊壓暗 & 整個窗震一下 & 補一行字，沒用到的不建立
    if (zoom.length > 1)
      play(".pickTable-cards", { zoom }, (value) => ({
        scale: `${value.zoom}`,
      }))
    if (dark.length > 1)
      play(".pickTable-dark", { opacity: dark }, (value) => value)
    if (shake.length > 1)
      play("[data-window='table']", { y: shake }, ({ y }) => ({
        translate: `0 ${y * unit}px`,
      }))
    if (late.length > 1)
      play(".pickTable-late", { opacity: late }, (value) => value)
    // 自己那張兩種結果的牌面都在，只留這一次的
    play(
      `.pickTable-face--${result === "lose" ? "win" : "lose"}`,
      { opacity: [[0, 0]] },
      (value) => value,
    )
    if (plan.isOtherBright)
      play(".pickTable-face--bright", { opacity: [[0, 1]] }, (value) => value)
    if (result !== "failed") {
      playPickResult(play, stage, plan, result)
      // 對照頁的小格沒放結算金額，整個窗也不跟著推近
      if (plan.sum && stage.querySelector(".sumMarks-dark"))
        playSumMarks(play, plan.sum, unit)
      return
    }
    playClose(play, plan.resultAt)
    play(
      ".pickPhone-toast",
      {
        opacity: [
          [plan.toastAt, 0],
          [plan.toastAt + 200, 1, out],
        ],
      },
      (value) => value,
    )
  }

/** 按下 CONFIRM 之後，那顆鈕自己的大小 & 變暗 */
export const buildPickConfirm =
  ({ confirmScale, confirmOff, endAt }: PickPlan): PickBuild =>
  (stage, track) => {
    const play = createTrackPlayer({ stage, endAt, track })
    const button = stage.querySelector(".pickTable-confirm")
    /** 按下去那一刻脹到多大，從那裡接著縮 */
    const pressedAt = (button && Number(getComputedStyle(button).scale)) || 1
    const scale: TrackKey[] = [[0, pressedAt], ...confirmScale.slice(1)]
    play(".pickTable-confirmWrap", { scale }, (value) => ({
      transform: `scale(${value.scale})`,
    }))
    play(".pickTable-confirmOff", { opacity: confirmOff }, (value) => value)
  }

/** 關窗 */
export const buildPickClose: PickBuild = (stage, track) =>
  playClose(createTrackPlayer({ stage, endAt: PICK_CLOSE_MS, track }), 0)
