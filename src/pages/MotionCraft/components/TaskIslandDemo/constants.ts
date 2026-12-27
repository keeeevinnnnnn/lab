import type { TaskIslandVariant } from "../../types"

/** 膠囊展開成清單時，完成的項目還倒不倒數 */
// prettier-ignore
export const TASK_ISLAND_OPTIONS: { value: TaskIslandVariant; label: string; note: string }[] = [
  { value: "hold", label: "A 展開時不倒數", note: "展開來看的期間，完成的項目不會被收走；收回去才重新倒數" },
  { value: "run", label: "B 照樣倒數", note: "對照用：看到一半，完成的項目自己不見了" },
]

/** 一筆任務要跑多久（ms） */
export const TASK_ISLAND_WORK_MS = 2000
/** 完成的任務停多久才收走（ms） */
export const TASK_ISLAND_STAY_MS = 4000
/** 最多同時幾筆 */
export const TASK_ISLAND_MAX = 4

/** 任務名稱，照順序輪著用 */
export const TASK_ISLAND_NAMES = [
  "Claiming daily bonus",
  "Settling rebate",
  "Redeeming points",
  "Claiming free spins",
]

/** 一筆任務 */
export type TaskIslandItem = {
  /** 第幾筆 */
  id: number
  /** 名稱 */
  name: string
  /** 是不是完成了 */
  isDone: boolean
}
