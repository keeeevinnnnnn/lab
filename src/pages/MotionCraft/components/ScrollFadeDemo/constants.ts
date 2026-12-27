import type { ScrollFadeVariant } from "../../types"

/** 捲動區邊緣漸隱的兩種做法 */
// prettier-ignore
export const SCROLL_FADE_OPTIONS: { value: ScrollFadeVariant; label: string; note: string }[] = [
  { value: "mask", label: "A 內容自己淡掉", note: "那個方向還有內容才淡，捲到頭就沒有；底是什麼都能用" },
  { value: "cover", label: "B 蓋一層底色", note: "邊緣蓋一層跟底同色的漸層，只能用在純色的底上" },
]

/** 漸隱最長多少（px） */
export const SCROLL_FADE_MAX = 56

/** 假清單 */
// prettier-ignore
export const SCROLL_FADE_ROWS: { value: number; name: string; amount: string }[] = [
  { value: 1, name: "Daily Check-in", amount: "₱50" },
  { value: 2, name: "First Deposit", amount: "₱200" },
  { value: 3, name: "Play 3 Games", amount: "₱80" },
  { value: 4, name: "Invite a Friend", amount: "₱300" },
  { value: 5, name: "Weekly Streak", amount: "₱500" },
  { value: 6, name: "Lucky Spin", amount: "₱20" },
  { value: 7, name: "Bet ₱1,000", amount: "₱100" },
  { value: 8, name: "Share a Win", amount: "₱30" },
  { value: 9, name: "Weekend Bonus", amount: "₱150" },
  { value: 10, name: "VIP Upgrade", amount: "₱800" },
  { value: 11, name: "Monthly Top-up", amount: "₱400" },
  { value: 12, name: "Anniversary Gift", amount: "₱1,000" },
]

/**
 * 上下兩邊的漸隱各要多長：那個方向還能捲多少就多長，最長 max。
 * 用在捲動區邊緣漸隱（ScrollFadeDemo）
 */
export const getScrollFadeLengths = (scroller: HTMLElement, max: number) => {
  /** 往下還能捲多少 */
  const rest =
    scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop
  return {
    top: Math.round(Math.min(Math.max(scroller.scrollTop, 0), max)),
    bottom: Math.round(Math.min(Math.max(rest, 0), max)),
  }
}
