import { getClaimPageCards, getClaimRewards } from "../ClaimBankDemo/constants"
import type { EntryWay } from "./components/EntryWindow/plans"
import { sumBy } from "lodash"

/**
 * 走到哪一步：
 * closed → 只有首頁
 * open → 窗開著
 * closing → 按了關閉，窗正在離開
 * viewing → 按了 VIEW EVENT，窗正在離開
 * event → 進到活動頁
 **/
export type EntryPhase = "closed" | "open" | "closing" | "viewing" | "event"

/** 這一次怎麼播 */
export type EntryTrial = {
  label: string
  /** 旁欄的說明 */
  note: string
  /** 播放速度 */
  rate: number
  /** 自己按哪一顆 */
  way?: EntryWay
  /** 窗打開多久後自己按（ms） */
  pressMs?: number
}

/** 平常的播法：播完等使用者按 */
export const ENTRY_NORMAL: EntryTrial = {
  label: "重播",
  note: "0.08 秒就看得到 UP TO ₱100,000，全部 0.9 秒站好；右上角從頭到尾都能關",
  rate: 1,
}

/** 旁欄可以選的其他播法 */
export const ENTRY_TRIALS: EntryTrial[] = [
  { ...ENTRY_NORMAL, label: "慢放", rate: 0.25 },
  {
    ...ENTRY_NORMAL,
    label: "進活動",
    note: "按 VIEW EVENT：引信燒進炸彈，炸彈鼓起來，整個窗往前衝，帶到活動頁",
    way: "view",
    pressMs: 1900,
  },
  {
    ...ENTRY_NORMAL,
    label: "提早關",
    note: "佈景還沒站好就按關閉，當場停住，整個窗沉一下淡掉",
    way: "close",
    pressMs: 420,
  },
]

/** 圖到齊或按了重播，隔多久打開（ms） */
export const ENTRY_LAG_MS = 400
/** 窗關掉後隔多久再打開（ms） */
export const ENTRY_REOPEN_MS = 1800
/** 活動頁停多久後回到首頁（ms） */
export const ENTRY_EVENT_MS = 2000

/** 進到活動頁時，領得到的是哪幾關 */
const EVENT_LEVELS = [1, 2, 3]
/** 活動頁露出來的任務卡 */
export const ENTRY_EVENT_CARDS = getClaimPageCards(EVENT_LEVELS)
/** 活動頁看板上待領多少 */
export const ENTRY_EVENT_AMOUNT = sumBy(getClaimRewards(EVENT_LEVELS), "amount")
