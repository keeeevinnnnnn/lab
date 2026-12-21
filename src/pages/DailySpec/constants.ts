import type {
  DailySpecDeposit,
  DailySpecSceneKey,
  DailySpecState,
  DailySpecStatus,
} from "./types"
import type { SyntheticEvent } from "react"

/** 第 1 筆的獎勵配置，狀態圖例也拿它當樣本 */
// prettier-ignore
export const DAILY_SPEC_SAMPLE: DailySpecDeposit = { no: 1, ordinal: "1st", percent: 20, maxBonus: 2000, bonus: 400 }

/** 今天每一筆的獎勵配置（示意用的假資料） */
// prettier-ignore
export const DAILY_SPEC_DEPOSITS: DailySpecDeposit[] = [
  DAILY_SPEC_SAMPLE,
  { no: 2, ordinal: "2nd", percent: 15, maxBonus: 1500, bonus: 300 },
  { no: 3, ordinal: "3rd", percent: 10, maxBonus: 1000, bonus: 200 },
  { no: 4, ordinal: "4th", percent: 8, maxBonus: 800, bonus: 160 },
]

/** 可以直接切過去的情境 */
// prettier-ignore
export const DAILY_SPEC_SCENES: { value: DailySpecSceneKey; label: string; state: DailySpecState }[] = [
  { value: "fresh", label: "今天還沒存", state: { gate: "ok", used: [] } },
  { value: "submitted", label: "送出一筆", state: { gate: "ok", used: ["pending"] } },
  { value: "success", label: "入帳成功", state: { gate: "ok", used: ["success"] } },
  { value: "failed", label: "沒領到獎", state: { gate: "ok", used: ["success", "failed"] } },
  { value: "done", label: "全部用完", state: { gate: "ok", used: ["success", "failed", "success", "success"] } },
  { value: "guest", label: "未登入", state: { gate: "guest", used: [] } },
  { value: "ineligible", label: "不符合條件", state: { gate: "ineligible", used: [] } },
  { value: "noReward", label: "不發獎日", state: { gate: "noReward", used: [] } },
]

/** 進頁面時的情境 */
export const DAILY_SPEC_DEFAULT_SCENE: DailySpecSceneKey = "fresh"

/** Status 欄的文字，入帳成功那一筆只有勾與金額 */
export const DAILY_SPEC_STATUS_LABEL: Record<DailySpecStatus, string> = {
  next: "Next",
  locked: "Locked",
  pending: "Pending",
  success: "",
  failed: "Failed",
}

/** 清單由上到下的順序：當前這一筆 → 還沒輪到的 → 已用掉的 */
const STATUS_RANK: Record<DailySpecStatus, number> = {
  next: 0,
  locked: 1,
  pending: 2,
  success: 2,
  failed: 2,
}

const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS

/** 文字裡的參照 [[4.3.5]] */
export const DAILY_SPEC_REF_PATTERN = /\[\[([\d.]+)\]\]/
/** 文案模板裡的變數 {名稱} */
export const DAILY_SPEC_VAR_PATTERN = /\{([^}]+)\}/

/** 參照指的是不是這一頁有的小節 */
export const isDailySpecLocalRef = (no: string) => no.startsWith("4.")

/** 既有規則表每一列開頭的小節編號，給參照跳過來用 */
export const getDailySpecRowNo = (cell: string) =>
  cell.match(/^\d\.\d\.\d/)?.[0]

/** 點了列裡面的小元件 → 不算點了那一列 */
export const stopDailySpecClick = (event: SyntheticEvent) =>
  event.stopPropagation()

/** 取某個情境的畫面狀態 */
export const getDailySpecSceneState = (
  value: DailySpecSceneKey,
): DailySpecState =>
  DAILY_SPEC_SCENES.find((scene) => scene.value === value)?.state ?? {
    gate: "ok",
    used: [],
  }

/** 清單上第幾筆現在是什麼狀態 */
const getStatus = (state: DailySpecState, index: number): DailySpecStatus => {
  if (state.gate !== "ok") return "locked"
  if (index < state.used.length) return state.used[index] ?? "locked"
  return index === state.used.length ? "next" : "locked"
}

/**
 * 由畫面狀態算出兩個畫面各自要顯示什麼。
 * 用在右側示意畫面（Screen）
 */
export const getDailySpecView = (state: DailySpecState) => {
  const isGuest = state.gate === "guest"
  const isOpen = state.gate === "ok" || isGuest
  const usedCount = state.gate === "ok" ? state.used.length : 0
  const isDone = usedCount === DAILY_SPEC_DEPOSITS.length
  const rows = DAILY_SPEC_DEPOSITS.map((deposit, index) => ({
    ...deposit,
    status: getStatus(state, index),
  })).sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status])

  return {
    isGuest,
    /** 入口與詳情頁看不看得到 */
    isOpen,
    isDone,
    /** 存款頁的券 */
    isCouponShown: state.gate === "ok" && !isDone,
    /** 當前這一筆，banner、券面、上方兩格都取它 */
    current: isOpen && !isDone ? DAILY_SPEC_DEPOSITS[usedCount] : undefined,
    rows,
    /** 清單目前的排列 */
    order: rows.map((row) => row.no).join("-"),
  }
}

/** 勾券送出一筆 → 多一筆處理中 */
export const submitDailySpecDeposit = (
  state: DailySpecState,
): DailySpecState =>
  state.gate !== "ok" || state.used.length >= DAILY_SPEC_DEPOSITS.length
    ? state
    : { ...state, used: [...state.used, "pending"] }

/** 最早那一筆處理中的有了結果 */
export const settleDailySpecDeposit = (
  state: DailySpecState,
  result: "success" | "failed",
): DailySpecState => {
  const index = state.used.indexOf("pending")
  if (index < 0) return state
  return {
    ...state,
    used: state.used.map((status, i) => (i === index ? result : status)),
  }
}

/** 距離下一個 00:00（GMT+8）還有多久，不足 1 分鐘算 1 分鐘 */
export const formatDailySpecTimeLeft = (now: number) => {
  const minutes = Math.ceil((DAY_MS - ((now + 8 * HOUR_MS) % DAY_MS)) / 60_000)
  return `Time Left ${Math.floor(minutes / 60)}h ${minutes % 60}m`
}
