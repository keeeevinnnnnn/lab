import type { DwellVariant } from "../../types"

/** 停留時間畫出來的兩種用法 */
// prettier-ignore
export const DWELL_OPTIONS: { value: DwellVariant; label: string; note: string }[] = [
  { value: "carousel", label: "A 輪播指示條", note: "這一張還會停多久，看指示條填到哪就知道" },
  { value: "toast", label: "B 提示引信線", note: "提示還剩多久會消失，看底下那條線就知道" },
]

/** 輪播每一張停留多久（ms） */
export const DWELL_SLIDE_MS = 4000

/** 提示停留多久（ms） */
export const DWELL_TOAST_MS = 4000

/** 輪播假資料 */
// prettier-ignore
export const DWELL_SLIDES: { value: number; title: string; sub: string }[] = [
  { value: 0, title: "Weekly Bonus", sub: "Up to ₱5,000 every week" },
  { value: 1, title: "Daily Missions", sub: "Finish 3 tasks, get rewards" },
  { value: 2, title: "Lucky Draw", sub: "One free spin every day" },
]
