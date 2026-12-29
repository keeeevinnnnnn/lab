import { formatThousand } from "@/utils/tool"
import { sum } from "lodash"

/** 領到的一關 */
export type ClaimReward = {
  /** 第幾關 */
  level: number
  /** 領多少 */
  amount: number
}

/** 每一個字往右佔多寬（窗寬 356 時的 px） */
const CHAR_STEPS: Record<string, number> = { "₱": 44.2, ",": 14, "1": 26 }
/** 1 以外的數字都一樣寬；還在往上加的時候 1 也佔這麼寬，旁邊的字才不會抖 */
const DIGIT_STEP = 35
/** 後面接逗號時收近多少 */
const COMMA_KERN: Record<string, number> = { "1": 3.7 }
const DIGIT_COMMA_KERN = 1.7
/** 每一格的圖比字往左多留多少，1 在格子裡置中，所以多一點 */
const CELL_LEFT: Record<string, number> = { "₱": 0, ",": 6.5, "1": 8.5 }
const DIGIT_CELL_LEFT = 3.5
/** 放金額的地方多寬 */
const AMOUNT_WIDTH = 317

/** 金額四捨五入到整數 → 一個字一格：₱、數字、逗號 */
export const getClaimChars = (amount: number) =>
  Array.from(`₱${formatThousand(Math.round(amount), 0)}`)

/** 金額的每一格各在哪、整串多寬；isRolling 是還在往上加，每個數字一樣寬 */
const layoutChars = (chars: string[], isRolling: boolean) => {
  const steps = chars.map((char, index) => {
    const isWide = isRolling && char === "1"
    const step = isWide ? DIGIT_STEP : (CHAR_STEPS[char] ?? DIGIT_STEP)
    if (chars[index + 1] !== ",") return step
    return step - ((!isWide && COMMA_KERN[char]) || DIGIT_COMMA_KERN)
  })
  const width = sum(steps)
  const left = (AMOUNT_WIDTH - width) / 2
  return {
    width,
    xs: chars.map((char, index) => {
      const cell =
        isRolling && char === "1"
          ? DIGIT_CELL_LEFT
          : (CELL_LEFT[char] ?? DIGIT_CELL_LEFT)
      return left + sum(steps.slice(0, index)) - cell
    }),
  }
}

/** 金額的每一格在哪（窗寬 356 時的 px） */
export const getClaimCharXs = (amount: number, isRolling = false) =>
  layoutChars(getClaimChars(amount), isRolling).xs

/** 整串金額多寬（窗寬 356 時的 px） */
export const getClaimAmountWidth = (amount: number) =>
  layoutChars(getClaimChars(amount), false).width

/** 金額太長時整組縮多小，放得下就是 1 */
export const getClaimAmountScale = (amount: number) =>
  Math.min(1, AMOUNT_WIDTH / layoutChars(getClaimChars(amount), true).width)
