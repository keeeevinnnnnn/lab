import type { PoolRollVariant } from "../../types"

/** 逐位滾輪換值的兩種捲法 */
// prettier-ignore
export const POOL_ROLL_OPTIONS: { value: PoolRollVariant; label: string; note: string }[] = [
  { value: "carry", label: "A 照進位量捲", note: "變動小就只有後面幾位在轉，前面幾位不動或只跳一格" },
  { value: "zero", label: "B 從 0 重捲", note: "對照用：不管變多少，每一位都從 0 重新捲一次" },
]

/** 起始金額，單位是分 */
export const POOL_ROLL_START = 8598000

/** 超過這個金額就回到起始金額，位數才不會變，單位是分 */
export const POOL_ROLL_LIMIT = 10000000

/** 小幅與大幅的加碼，單位是分 */
export const POOL_ROLL_STEP_SMALL = 44000
export const POOL_ROLL_STEP_LARGE = 1234567

/** 一位最多照實捲幾格，超過就只捲一圈再多捲到新數字 */
export const POOL_ROLL_CARRY_CAP = 20

/** 金額的一格：符號或一條數字帶 */
export type PoolRollItem = {
  /** 這一格的 key */
  value: string
  /** 逗號或小數點，數字帶不給 */
  char?: string
  /** 數字帶由上到下的數字，第一個是舊數字、最後一個是新數字 */
  cells?: number[]
  /** 在會動的幾條裡由左數第幾條，不動的是 -1 */
  movingIndex: number
}

/**
 * 金額從 from 換到 to 時，每一位的數字帶。
 * 用在逐位滾輪換值（PoolRollDemo）。只處理變大，from 與 to 都是分。
 * - carry：這一位實際進位幾次就捲幾格；超過上限的捲法見 getPoolRollSteps
 * - zero：每一位從 0 捲一圈再捲到新數字
 */
export const buildPoolRollItems = (
  from: number,
  to: number,
  variant: PoolRollVariant,
): PoolRollItem[] => {
  /** 總共幾位，至少三位才有個位數與兩位小數 */
  const digitCount = String(to).padStart(3, "0").length
  /** 目前排到第幾條會動的 */
  let movingCount = 0
  /** 左邊那一位捲了幾格 */
  let leftSteps = 0

  return Array.from({ length: digitCount }, (_, index) => {
    /** 由右數第幾位，0 是分 */
    const place = digitCount - 1 - index
    const unit = 10 ** place
    /** 這一位實際進位幾次 */
    const carry = Math.floor(to / unit) - Math.floor(from / unit)
    /** 這一位的新數字 */
    const digit = Math.floor(to / unit) % 10
    /** 捲幾格 */
    const steps = getPoolRollSteps(variant, carry, digit, leftSteps)
    leftSteps = steps
    /** 數字帶的第一個數字 */
    const first = variant === "zero" ? 0 : Math.floor(from / unit) % 10
    const column: PoolRollItem = {
      value: `digit-${place}`,
      cells: Array.from({ length: steps + 1 }, (__, i) => (first + i) % 10),
      movingIndex: steps > 0 ? movingCount++ : -1,
    }
    /** 這一位後面要不要接符號 */
    const char = getPoolRollChar(place)
    return char
      ? [column, { value: `char-${place}`, char, movingIndex: -1 }]
      : [column]
  }).flat()
}

/**
 * 這一位捲幾格。
 * 超過上限的位數只捲一圈再多捲到新數字；比左邊那一位少就再補整圈，右邊的才不會比左邊先停
 */
const getPoolRollSteps = (
  variant: PoolRollVariant,
  carry: number,
  digit: number,
  leftSteps: number,
) => {
  if (variant === "zero") return 10 + digit
  if (carry <= POOL_ROLL_CARRY_CAP) return carry
  /** 一圈再多捲到新數字 */
  const steps = 10 + (carry % 10)
  return steps + 10 * Math.ceil(Math.max(leftSteps - steps, 0) / 10)
}

/** 這一位後面接的符號：個位數後面是小數點，每三位一個逗號 */
const getPoolRollChar = (place: number) => {
  if (place === 2) return "."
  if (place > 2 && (place - 2) % 3 === 0) return ","
  return ""
}
