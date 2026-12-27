import type { SpotPressVariant } from "../../types"

/** 追光卡按下去時光團有沒有反應 */
// prettier-ignore
export const SPOT_PRESS_OPTIONS: { value: SpotPressVariant; label: string; note: string }[] = [
  { value: "press", label: "A 按下會亮", note: "按下去光團脹大變亮，放開慢慢退回" },
  { value: "plain", label: "B 沒有反應", note: "對照用：光只跟著滑鼠走，按下去沒有變化" },
]

/** 假入口卡 */
// prettier-ignore
export const SPOT_PRESS_CARDS: { value: number; title: string; sub: string }[] = [
  { value: 0, title: "Weekly Bonus", sub: "Up to ₱5,000" },
  { value: 1, title: "Daily Missions", sub: "3 tasks today" },
]
