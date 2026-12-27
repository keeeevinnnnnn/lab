/** 兩塊看板：頁籤、說明、金額、按鈕、補充 */
// prettier-ignore
export const LEVEL_ENTER_BOARDS: { value: string; title: string; label?: string; amount: string; btn?: string; foot?: string }[] = [
  { value: "claimed", title: "Reward Board", label: "Cash Bonus Claimed Today", amount: "₱1,280.00" },
  { value: "unclaimed", title: "Unclaimed Rewards", amount: "₱388.00", btn: "Claim All", foot: "Resets in 10:09:23" },
]

/**
 * 等級的按鈕狀態：
 * redeem → 可以領
 * play → 流水還沒到
 * redeemed → 今天領過了
 **/
export type LevelEnterStatus = "redeem" | "play" | "redeemed"

/** 各狀態按鈕上的字 */
export const LEVEL_ENTER_BTN_TEXT: Record<LevelEnterStatus, string> = {
  redeem: "Claim",
  play: "Play",
  redeemed: "Claimed",
}

/** 等級卡：等級、獎金、流水進度（0 到 1）、進度文字、按鈕狀態 */
// prettier-ignore
export const LEVEL_ENTER_ROWS: { value: number; reward: string; progress: number; progressText: string; status: LevelEnterStatus }[] = [
  { value: 2, reward: "₱20", progress: 1, progressText: "5,000/5,000", status: "redeem" },
  { value: 3, reward: "₱50", progress: 0.5, progressText: "5,000/10,000", status: "play" },
  { value: 4, reward: "₱120", progress: 0.25, progressText: "5,000/20,000", status: "play" },
  { value: 5, reward: "₱300", progress: 0.1, progressText: "5,000/50,000", status: "play" },
  { value: 6, reward: "₱800", progress: 0.05, progressText: "5,000/100,000", status: "play" },
  { value: 7, reward: "₱1,800", progress: 0.025, progressText: "5,000/200,000", status: "play" },
  { value: 8, reward: "₱5,000", progress: 0.01, progressText: "5,000/500,000", status: "play" },
  { value: 9, reward: "₱12,000", progress: 0.005, progressText: "5,000/1,000,000", status: "play" },
  { value: 10, reward: "₱30,000", progress: 0.0025, progressText: "5,000/2,000,000", status: "play" },
  { value: 1, reward: "₱8", progress: 1, progressText: "1,000/1,000", status: "redeemed" },
]
