import type { ShiftStaggerVariant } from "../../types"

/** 一項被移走後，後面幾項怎麼補上來 */
// prettier-ignore
export const SHIFT_STAGGER_OPTIONS: { value: ShiftStaggerVariant; label: string; note: string }[] = [
  { value: "stagger", label: "A 近的先動", note: "緊接在後面的那一項先補上來，越遠的越晚動" },
  { value: "together", label: "B 一起動", note: "對照用：後面幾項同一刻一起補上來" },
]

/** 被領走的那一項原地淡掉要多久（ms），樣式檔的數字要一起改 */
export const SHIFT_STAGGER_LEAVE_MS = 200

/** 每遠一項晚多久才動（ms） */
export const SHIFT_STAGGER_STEP_MS = 35

/** 假任務 */
// prettier-ignore
export const SHIFT_STAGGER_ROWS: { value: number; name: string; amount: string }[] = [
  { value: 1, name: "Daily Check-in", amount: "₱50" },
  { value: 2, name: "First Deposit", amount: "₱200" },
  { value: 3, name: "Play 3 Games", amount: "₱80" },
  { value: 4, name: "Invite a Friend", amount: "₱300" },
  { value: 5, name: "Weekly Streak", amount: "₱500" },
  { value: 6, name: "Lucky Spin", amount: "₱20" },
]

/** 清單的狀態 */
export type ShiftStaggerState = {
  /** 由上到下的順序 */
  order: number[]
  /** 已經領過的 */
  claimed: number[]
  /** 正在原地淡掉的那一項，沒有是 0 */
  leaving: number
  /** 剛搬到最下面的那一項，沒有是 0 */
  arrived: number
  /** 每一項晚多久才動（ms） */
  delays: Record<number, number>
}

/** 一開始的清單 */
export const SHIFT_STAGGER_INITIAL: ShiftStaggerState = {
  order: SHIFT_STAGGER_ROWS.map((row) => row.value),
  claimed: [],
  leaving: 0,
  arrived: 0,
  delays: {},
}

/**
 * 把正在淡掉的那一項搬到最下面，並算出後面每一項晚多久補上來。
 * 用在補位按距離錯拍（ShiftStaggerDemo）。
 * 緊接在後面的那一項不等，每遠一項多等 SHIFT_STAGGER_STEP_MS；isStaggered 是 false 就都不等
 */
export const settleShiftStagger = (
  state: ShiftStaggerState,
  isStaggered: boolean,
): ShiftStaggerState => {
  /** 被移走的那一項原本排第幾 */
  const from = state.order.indexOf(state.leaving)
  if (from < 0) return state
  return {
    order: [...state.order.filter((id) => id !== state.leaving), state.leaving],
    claimed: [...state.claimed, state.leaving],
    leaving: 0,
    arrived: state.leaving,
    delays: Object.fromEntries(
      state.order.map((id, index) => [
        id,
        isStaggered ? Math.max(index - from - 1, 0) * SHIFT_STAGGER_STEP_MS : 0,
      ]),
    ),
  }
}
