import type { TrackEase, TrackKey } from "../../../tracks"
import type { SumAmount } from "../constants"

/** 一個元素在某一刻的樣子，位置都是寬 390 時的 px */
export type SumPose = {
  opacity: number
  /** 左右、上下在哪：飛的字是從窗的左上角算到字的中心，其餘是離原位多遠 */
  x: number
  y: number
  /** 大小 */
  scale: number
  /** 再乘上去的寬與高，壓扁拉長用 */
  scaleX: number
  scaleY: number
  /** 歪幾度，順時針是正的 */
  tilt: number
}

/** 一個元素怎麼動，沒寫到的就是不動 */
export type SumMotion = Partial<Record<keyof SumPose, TrackKey[]>>

/** 到某一刻要變成的樣子，走過去的曲線不給就是等速 */
export type SumFrame = [ms: number, pose: Partial<SumPose>, ease?: TrackEase]

/**
 * 會動的部分：
 * window → 整個窗
 * cards → 兩張牌
 * bonus → 上面獎金那格
 * boost → 上面加碼那格
 * veil → 壓暗，蓋在牌與結果的字上面，不蓋金額與 CONFIRM
 * dark → 壓暗，整個窗都蓋住
 * flyBonus → 飛出來的獎金
 * flyBoost → 飛出來的加碼
 * total → 總額
 * keep → 輸了的獎金
 * confirm → CONFIRM
 **/
export type SumPart =
  | "window"
  | "cards"
  | "bonus"
  | "boost"
  | "veil"
  | "dark"
  | "flyBonus"
  | "flyBoost"
  | "total"
  | "keep"
  | "confirm"

/** 一團星星從某一點噴開 */
export type SumBurst = {
  /** 第幾毫秒 */
  at: number
  /** 從哪裡噴（從窗的左上角算起，寬 390 時的 px） */
  x: number
  y: number
  /** 幾顆 */
  count: number
  /** 飛多遠（px） */
  reach: number
  /** 上下飛的距離是左右的幾成 */
  flat: number
  /** 多久消失（ms） */
  ms: number
  /** 一起擴出去的圈最後多大，不給就沒有圈 */
  ring?: number
}

/** 一顆射向總額的星星 */
export type SumShot = {
  /** 射出、射到的時刻（ms） */
  at: number
  hitAt: number
  /** 左右、上下的位置 */
  x: TrackKey[]
  y: TrackKey[]
}

/** 結算金額的完整時間表 */
export type SumPlan = {
  /** 每個部分怎麼動 */
  motions: Partial<Record<SumPart, SumMotion>>
  /** 噴開的星星 */
  bursts: SumBurst[]
  /** 射向總額的星星 */
  shots: SumShot[]
  /** 總額漲到第幾截，不給就一直是最後的數 */
  totalStep?: TrackKey[]
  /** 上面的獎金換成總額：第幾毫秒、花多久（ms），0 是直接換 */
  swap?: { at: number; ms: number }
  /** 用算式版自己的那一套金額 */
  isFormula?: boolean
  /** 看到總額的時刻（ms），輸了是看到獎金 */
  seenAt: number
  /** 可以按 CONFIRM 的時刻（ms） */
  confirmAt: number
  /** 全部站穩的時刻（ms） */
  doneAt: number
}

/** 一種做法：結果的字出現的時刻、金額 → 完整時間表；rule 是給開發看的規則 */
export type SumWayPlan = {
  build: (at: number, amount: SumAmount) => SumPlan
  rule: string
}
