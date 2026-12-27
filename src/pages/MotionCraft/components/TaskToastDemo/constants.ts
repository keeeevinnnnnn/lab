import type { TaskToastVariant } from "../../types"

/** 送出後的提示怎麼交代結果 */
// prettier-ignore
export const TASK_TOAST_OPTIONS: { value: TaskToastVariant; label: string; note: string }[] = [
  { value: "one", label: "A 同一則走完", note: "同一則提示從處理中變成結果，失敗的留著等你處理" },
  { value: "split", label: "B 結果另開一則", note: "對照用：結果換成另一則，失敗的也會自己消失" },
]

/** 假請求要多久才回來（ms） */
export const TASK_TOAST_WORK_MS = 1800

/** 提示的狀態：處理中、成功、失敗 */
export type TaskToastStatus = "loading" | "success" | "error"

/** 畫面上的那一則提示 */
export type TaskToastState = {
  /** 第幾則，換一則就重新進場 */
  id: number
  /** 狀態 */
  status: TaskToastStatus
  /** 這一次請求會不會失敗 */
  willFail: boolean
}

/** 各狀態的標題與說明 */
// prettier-ignore
export const TASK_TOAST_TEXT: Record<TaskToastStatus, { title: string; sub: string }> = {
  loading: { title: "Claiming reward", sub: "Hold on a moment" },
  success: { title: "Reward claimed", sub: "₱500 added to your wallet" },
  error: { title: "Claim failed", sub: "Network error, nothing was charged" },
}
