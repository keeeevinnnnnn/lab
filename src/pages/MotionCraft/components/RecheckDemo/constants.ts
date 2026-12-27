import type { RecheckVariant } from "../../types"

/** 重新檢查資格的方式 */
// prettier-ignore
export const RECHECK_OPTIONS: { value: RecheckVariant; label: string; note: string }[] = [
  { value: "queue", label: "A 一條一條", note: "沒過的條件排隊檢查，過一條少一條，看得出卡在哪" },
  { value: "batch", label: "B 一起出結果", note: "對照用：全部一起檢查，等到最後才一次全變" },
]

/** 檢查一條要多久（ms） */
export const RECHECK_ITEM_MS = 900

/** 資格條件，isPassed 是一開始過了沒，reason 是沒過的原因 */
// prettier-ignore
export const RECHECK_ITEMS: { value: number; label: string; isPassed: boolean; reason: string }[] = [
  { value: 1, label: "Account verified", isPassed: true, reason: "" },
  { value: 2, label: "Deposit ₱500 today", isPassed: false, reason: "₱300 so far" },
  { value: 3, label: "Bind a payment method", isPassed: true, reason: "" },
  { value: 4, label: "Bet ₱1,000 this week", isPassed: false, reason: "₱640 so far" },
]

/** 資格檢查的狀態 */
export type RecheckState = {
  /** 過了的條件 */
  passed: number[]
  /** 正在檢查的條件 */
  running: number[]
}

/** 一開始的狀態 */
export const RECHECK_INITIAL: RecheckState = {
  passed: RECHECK_ITEMS.filter((item) => item.isPassed).map(
    (item) => item.value,
  ),
  running: [],
}

/** 還沒過的條件 */
export const getRecheckFailed = (passed: number[]) =>
  RECHECK_ITEMS.filter((item) => !passed.includes(item.value)).map(
    (item) => item.value,
  )

/** 正在檢查的那幾條過了 → 一條一條的版本接著檢查下一條 */
export const settleRecheck = (
  state: RecheckState,
  isQueue: boolean,
): RecheckState => {
  const passed = [...state.passed, ...state.running]
  const failed = getRecheckFailed(passed)
  return { passed, running: isQueue ? failed.slice(0, 1) : [] }
}
