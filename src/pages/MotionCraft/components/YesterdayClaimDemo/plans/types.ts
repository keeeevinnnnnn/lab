import type { TrackEase, TrackKey } from "../../../tracks"

/** 一樣東西在某一刻的樣子，位移都是窗寬 366 時的 px */
export type YesterdayPose = {
  opacity: number
  /** 離原位多遠 */
  x: number
  y: number
  /** 大小 */
  scale: number
  /** 再乘上去的寬與高，壓扁拉長用 */
  scaleX: number
  scaleY: number
  /** 歪幾度，順時針是正的 */
  tilt: number
  /** 立體翻幾度：前後翻、左右翻 */
  turnX: number
  turnY: number
}

/** 一樣東西怎麼動，沒寫到的就是不動 */
export type YesterdayMotion = Partial<Record<keyof YesterdayPose, TrackKey[]>>

/** 到某一刻要變成的樣子，走過去的曲線不給就是等速 */
export type YesterdayFrame = [
  ms: number,
  pose: Partial<YesterdayPose>,
  ease?: TrackEase,
]

/**
 * 會動的部分：
 * mask → 窗後面的壓暗
 * dialog → 整個窗的開與關
 * today → 領取後的底圖
 * glow → 名牌後面的光
 * bigGlow → 金豬後面的光
 * nameplate → 名牌
 * caption → 名牌上的小字，跟著名牌一起動
 * amount → 名牌上的金額
 * batLeft → 領取前的左蝙蝠
 * batRight → 領取前的右蝙蝠
 * missions → 任務剪貼板
 * tickets → 刮刮卡
 * coin → 硬幣，在金豬後面
 * pig → 金豬
 * batsClaimed → 領取後的蝙蝠
 * ready → 緞帶 READY TO CLAIM
 * claimed → 緞帶 REWARD CLAIMED
 * claim → CLAIM 按鈕
 * view → VIEW BONUS & MISSIONS 按鈕
 * toast → 沒領到的提示
 **/
export type YesterdayPart =
  | "mask"
  | "dialog"
  | "today"
  | "glow"
  | "bigGlow"
  | "nameplate"
  | "caption"
  | "amount"
  | "batLeft"
  | "batRight"
  | "missions"
  | "tickets"
  | "coin"
  | "pig"
  | "batsClaimed"
  | "ready"
  | "claimed"
  | "claim"
  | "view"
  | "toast"

/** 一段動作：每一樣東西一刻一刻的樣子，某一刻沒寫到的就跟上一刻一樣 */
export type YesterdayScript<Part extends string = YesterdayPart> = Partial<
  Record<Part, YesterdayFrame[]>
>

/** 一段動畫的時間表 */
export type YesterdayPlan = {
  /** 每一樣東西怎麼動 */
  motions: Partial<Record<string, YesterdayMotion>>
  /** 數字開始收走的時刻（ms） */
  gatherAt?: number
  /** 可以按下一步的時刻（ms）；沒領到就沒有 */
  readyAt?: number
  /** 全部播完（ms） */
  endAt: number
}

/** 按下 CLAIM 之後：後端多久回（ms）、有沒有領到、窗打開多久才按的（ms），不給就是窗早就停好了 */
export type YesterdayAsk = {
  replyMs: number
  isClaimed: boolean
  pressedMs?: number
}
