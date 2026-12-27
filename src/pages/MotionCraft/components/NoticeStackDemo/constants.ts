import type { NoticeStackVariant } from "../../types"

/** 一則通知被滑掉時其餘幾則什麼時候補位 */
// prettier-ignore
export const NOTICE_STACK_OPTIONS: { value: NoticeStackVariant; label: string; note: string }[] = [
  { value: "early", label: "A 邊飛邊補位", note: "被滑掉的那一則還在飛，後面幾則就往前補" },
  { value: "late", label: "B 飛完才補位", note: "對照用：等它飛出去了，後面幾則才動" },
]

/** 橫向拖過這個距離才當成要滑掉，之前都當成點擊（px） */
export const NOTICE_STACK_LOCK = 6
/** 放手時拖過這個距離就滑掉（px） */
export const NOTICE_STACK_PASS = 100
/** 放手時甩得夠快也滑掉（px/ms） */
export const NOTICE_STACK_FLING = 0.11

/** 通知 */
// prettier-ignore
export const NOTICE_STACK_ITEMS: { value: number; title: string; sub: string }[] = [
  { value: 1, title: "₱500 bonus arrived", sub: "Daily deposit reward" },
  { value: 2, title: "Free spin ×10 arrived", sub: "Weekly card, day 3" },
  { value: 3, title: "₱120 rebate arrived", sub: "Yesterday's bets" },
  { value: 4, title: "Level up to VIP 3", sub: "New rebate rate unlocked" },
]

/** 通知疊的狀態 */
export type NoticeStackState = {
  /** 還在的通知，最前面的排第一 */
  order: number[]
  /** 正在飛出去的那一則與方向（1 往右、-1 往左），沒有是 null */
  leaving: { value: number; side: number } | null
  /** 是不是攤開 */
  isOpen: boolean
}

/** 一開始的狀態 */
export const NOTICE_STACK_INITIAL: NoticeStackState = {
  order: NOTICE_STACK_ITEMS.map((item) => item.value),
  leaving: null,
  isOpen: false,
}

/** 某一則排在第幾層：邊飛邊補位的版本不把正在飛的那一則算進去 */
export const getNoticeDepth = (
  state: NoticeStackState,
  value: number,
  isEarly: boolean,
) => {
  const leaving = state.leaving?.value
  if (!isEarly || value === leaving) return state.order.indexOf(value)
  return state.order.filter((item) => item !== leaving).indexOf(value)
}
