import type { TaskCheckVariant } from "../../types"

/** 任務打勾的方式 */
// prettier-ignore
export const TASK_CHECK_OPTIONS: { value: TaskCheckVariant; label: string; note: string }[] = [
  { value: "steps", label: "A 有先後", note: "框先填滿，勾跟著出來，刪除線再從左畫到右" },
  { value: "instant", label: "B 直接換", note: "對照用：框、勾、刪除線同一刻出現" },
]

/** 任務，isDone 是一開始完成了沒 */
// prettier-ignore
export const TASK_CHECK_ITEMS: { value: number; label: string; reward: string; isDone: boolean }[] = [
  { value: 1, label: "Log in today", reward: "+10", isDone: true },
  { value: 2, label: "Deposit once", reward: "+50", isDone: false },
  { value: 3, label: "Play 3 rounds", reward: "+30", isDone: false },
  { value: 4, label: "Share with a friend", reward: "+20", isDone: false },
]

/** 一開始就完成的任務 */
export const TASK_CHECK_INITIAL = TASK_CHECK_ITEMS.filter(
  (item) => item.isDone,
).map((item) => item.value)
