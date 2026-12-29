import type { ClaimCoinPhase } from "../ClaimCoinDemo/constants"
import type { FlightAim } from "../ClaimCoinDemo/detail/flights/common"
import type { ClaimAsk } from "../ClaimCoinDemo/detail/tracks"

/**
 * 金幣從任務卡飛進看板的四種飛法：
 * arc → 弧線落袋
 * loop → 繞頂落入
 * dash → 蓄力直衝
 * now → 原本那版
 **/
export type FlightWay = "arc" | "loop" | "dash" | "now"

/** 卡片上可以換的飛法，順序跟對照頁一樣 */
// prettier-ignore
export const COIN_FLIGHT_OPTIONS: { value: FlightWay; label: string; note: string }[] = [
  { value: "arc", label: "1 弧線落袋", note: "往左上劃一道弧，掉進看板最左邊那堆金幣" },
  { value: "loop", label: "2 繞頂落入", note: "從金額旁邊繞上去，高過金額再掉進來" },
  { value: "dash", label: "3 蓄力直衝", note: "先往下一沉，直直往上撞進金額" },
  { value: "now", label: "4 原本那版", note: "對照用：直上直下，中途會先蓋過金額" },
]

/** 金幣從空中分開後才起飛，這裡一律 0.2 秒領到（ms） */
export const COIN_FLIGHT_ASK: ClaimAsk = { replyMs: 200, isClaimed: true }

/** 三張任務卡的上緣，由上到下（寬 390 時的 px） */
export const COIN_FLIGHT_CARD_TOPS = [254, 368, 482]
/** 最下面那張卡 */
export const COIN_FLIGHT_LAST_CARD = COIN_FLIGHT_CARD_TOPS.length - 1
/** 三張都還沒領 */
export const COIN_FLIGHT_IDLE_PHASES = COIN_FLIGHT_CARD_TOPS.map(
  (): ClaimCoinPhase => "idle",
)
/** 看板還沒入帳 */
export const COIN_FLIGHT_EMPTY_BOARD = { from: 0, to: 0 }
/** 領取鈕的中心：左右在哪、離任務卡上緣多遠 */
const BUTTON = { x: 306, y: 69.5 }
/** 看板上那堆金幣的中心 */
const PILE = { x: 39, y: 173 }
/** 看板金額的上下中線 */
const AMOUNT_Y = 173.5

/** 看板原本有多少：金額的中心與左緣在哪 */
export const COIN_FLIGHT_TOTALS = {
  small: { from: 0, x: 340.5, left: 317 },
  large: { from: 12580, x: 318, left: 271.5 },
}
/** 看板原本的金額大小 */
export type FlightTotal = keyof typeof COIN_FLIGHT_TOTALS

/** 第幾張卡的領取鈕中心（寬 390 時的 px） */
export const getFlightStart = (card: number) => ({
  x: BUTTON.x,
  y: COIN_FLIGHT_CARD_TOPS[card] + BUTTON.y,
})

/** 從第幾張卡起飛、看板原本有多少 → 要飛去的位置離領取鈕多遠 */
export const getFlightAim = (card: number, total: FlightTotal): FlightAim => {
  const start = getFlightStart(card)
  const { x, left } = COIN_FLIGHT_TOTALS[total]
  return {
    amount: { x: x - start.x, y: AMOUNT_Y - start.y },
    amountLeft: left - start.x,
    pile: { x: PILE.x - start.x, y: PILE.y - start.y },
  }
}

/** 自己按下去之前先停多久（ms） */
export const COIN_FLIGHT_PRESS_MS = 400
/** 連領三張時，一張隔一張多久按（ms） */
export const COIN_FLIGHT_NEXT_MS = 260
/** 三張都領完多久後回到可以領的樣子（ms） */
export const COIN_FLIGHT_RESET_MS = 2600
/** 慢放的倍率 */
export const COIN_FLIGHT_SLOW_RATE = 0.2
