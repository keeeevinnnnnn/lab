import type { TrackKey } from "../../../tracks"
import type { SumPlan } from "../../PickSumDemo/plans/types"

/** 一張牌怎麼動，時刻從按下 CONFIRM 算起 */
export type PickCardMotion = {
  /** 左右位移（px），往中間是正的 */
  x: TrackKey[]
  /** 上下位移（px），往上是負的 */
  y: TrackKey[]
  /** 大小 */
  scale: TrackKey[]
  /** 歪幾度，順時針是正的 */
  tilt: TrackKey[]
  /** 翻到幾度：0 是牌背，正負 180 都是牌面 */
  angle: TrackKey[]
  /** 牌離開桌面多高：0 貼著，1 是一張牌剛好拿起來 */
  lift: TrackKey[]
  /** 牌變暗：0 是原本，1 是全黑 */
  shade: TrackKey[]
}

/**
 * 結果怎麼出現：
 * soft → 底圖慢慢淡入，字晚一拍彈出來，上下兩個金額一起跑
 * stamp → 底圖一下換掉，字同一刻蓋上去，下面的金額跑完上面才換
 * sum → 底圖與字同 stamp，下面先寫算式再拍下總額
 * text → 底圖與字同 stamp，不管金額
 * calm → 底圖與字原地淡入，不管金額
 **/
export type PickFinish = "soft" | "stamp" | "sum" | "text" | "calm"

/** 按下 CONFIRM 之後的完整時間表 */
export type PickPlan = {
  /** 自己選的那張 */
  mine: PickCardMotion
  /** 另一張 */
  other: PickCardMotion
  /** 底框留在桌上，不跟著牌提起來翻 */
  isFrameStill?: boolean
  /** 對手的牌面換成亮的 */
  isOtherBright?: boolean
  /** 兩張牌一起放大多少 */
  zoom: TrackKey[]
  /** 牌以外的地方壓多暗：0 是原本，1 是全黑 */
  dark: TrackKey[]
  /** 整個窗上下震（px） */
  shake: TrackKey[]
  /** 等太久時補的那行字 */
  late: TrackKey[]
  /** CONFIRM 的大小 */
  confirmScale: TrackKey[]
  /** CONFIRM 變暗：0 是原本，1 是全暗 */
  confirmOff: TrackKey[]
  /** 結果怎麼出現 */
  finish: PickFinish
  /** 結算金額另外用「翻牌的結算金額」那一套 */
  sum?: SumPlan
  /** 兩張牌面都讀得出來、知道輸贏的時刻（ms）；沒領到就沒有 */
  seenAt?: number
  /** 開始出現結果的時刻（ms）；沒領到就是開始關窗的時刻 */
  resultAt: number
  /** 可以再按一次 CONFIRM 關窗的時刻（ms） */
  confirmAt: number
  /** 沒領到的提示出現的時刻（ms） */
  toastAt: number
  /** 全部播完（ms） */
  endAt: number
}
