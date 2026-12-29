/**
 * 走到哪一步：
 * opening → 窗正在打開
 * idle → 等使用者按 CLAIM
 * claiming → 送出到換成領取後的畫面
 * claimed → 等使用者按 VIEW BONUS & MISSIONS
 * closed → 窗關掉了
 **/
export type YesterdayPhase =
  "opening" | "idle" | "claiming" | "claimed" | "closed"

/** 這一次怎麼播：多快、補領多少、後端多久回（ms）、有沒有領到、要講的一句話 */
export type YesterdayTrial = {
  label: string
  rate: number
  amount: number
  replyMs: number
  isClaimed: boolean
  note: string
}

/** 平常的播法：0.3 秒回來，領到 */
export const YESTERDAY_NORMAL: YesterdayTrial = {
  label: "正常",
  rate: 1,
  amount: 388,
  replyMs: 300,
  isClaimed: true,
  note: "數字收進 ₱，小豬把它頂上去變成金幣，砸下來吃掉，長成大金豬。",
}

/** 旁欄可以選的其他播法 */
export const YESTERDAY_TRIALS: YesterdayTrial[] = [
  { ...YESTERDAY_NORMAL, label: "慢放", rate: 0.25 },
  {
    ...YESTERDAY_NORMAL,
    label: "大金額",
    amount: 1000000,
    note: "₱1,000,000 也是同一段時間收完，不會因為位數多就變慢。",
  },
  {
    ...YESTERDAY_NORMAL,
    label: "等 3 秒",
    replyMs: 3000,
    note: "後端 3 秒才回來，看按下去之後等的時候長什麼樣子。",
  },
  {
    ...YESTERDAY_NORMAL,
    label: "沒領到",
    isClaimed: false,
    note: "金額落回名牌、小豬縮回去，跳一則提示，再關窗。",
  },
]

/** 自動播的時候，可以按之後停多久才按 CLAIM（ms） */
export const YESTERDAY_LAG_MS = 700
/** 窗關掉多久後再打開一次（ms） */
export const YESTERDAY_REOPEN_MS = 900
/** 沒領到的提示停多久（ms） */
export const YESTERDAY_TOAST_MS = 2400
