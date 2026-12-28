import { formatThousand } from "@/utils/tool"
import { range, sumBy } from "lodash"

/** 這一次怎麼回 */
export type ClaimAllAsk = {
  /** 多久才回（ms） */
  replyMs: number
  /** 每一張任務卡各領多少 */
  shares: number[]
  /** 有沒有領到 */
  isClaimed: boolean
}

/**
 * 走到哪一步：
 * idle → 可以領
 * playing → 等後端、開窗、看金額
 * ready → 看完了，等按 CONFIRM
 * closing → 按了 CONFIRM，關窗、錢進看板
 * claimed → 全部領完
 **/
export type ClaimAllPhase = "idle" | "playing" | "ready" | "closing" | "claimed"

/**
 * 卡片上可以換的幾種情況：
 * small → 金額小
 * large → 金額大
 * slow → 等一下才領到
 * failed → 沒領到
 **/
export type ClaimAllCase = "small" | "large" | "slow" | "failed"

/** 三張任務卡由上到下各領多少：金額小、金額大 */
export const CLAIM_ALL_SHARES = {
  small: [18, 18, 18],
  large: [2516, 3774, 6290],
}

/** 卡片上可以換的幾種情況 */
// prettier-ignore
export const CLAIM_ALL_CASES: { value: ClaimAllCase; label: string; note: string; ask: ClaimAllAsk }[] = [
  { value: "small", label: "₱54", note: "標籤滑到哪一關，金額就加到哪一關", ask: { replyMs: 200, shares: CLAIM_ALL_SHARES.small, isClaimed: true } },
  { value: "large", label: "₱12,580", note: "金額再大也跑一樣久", ask: { replyMs: 200, shares: CLAIM_ALL_SHARES.large, isClaimed: true } },
  { value: "slow", label: "等 1.5 秒", note: "等太久時，任務卡由下往上輪流抬起來", ask: { replyMs: 1500, shares: CLAIM_ALL_SHARES.small, isClaimed: true } },
  { value: "failed", label: "沒領到", note: "不開窗，入口晃一下，跳提示", ask: { replyMs: 1000, shares: CLAIM_ALL_SHARES.small, isClaimed: false } },
]

/** 會跑的金額切成幾格 */
export const CLAIM_ALL_ROLL_STEPS = 20
/** 長條最後再疊舊的、新的各一格，一推就換用這兩格；舊的在第幾格 */
export const CLAIM_ALL_PUSH_ROW = CLAIM_ALL_ROLL_STEPS + 1
/** 長條一共幾格 */
export const CLAIM_ALL_ROWS = CLAIM_ALL_PUSH_ROW + 2

/** 看板與入口的金額從多少跑到多少，每一格各是什麼字；前段跑得快、尾段慢下來，最後是舊的與新的 */
export const getClaimAllRoll = (from: number, to: number) => {
  const rolling = range(CLAIM_ALL_ROLL_STEPS + 1).map((step) => {
    const done = 1 - (1 - step / CLAIM_ALL_ROLL_STEPS) ** 4
    return from + (to - from) * done
  })
  return [...rolling, from, to].map((value) => formatThousand(value))
}

/** 金額 → 一個字一格：₱、數字、逗號 */
export const getClaimAllChars = (amount: number) =>
  Array.from(`₱${formatThousand(amount, 0)}`)

/** 窗裡的 ₱ 與逗號往右佔多寬（px） */
const CHAR_STEPS: Record<string, number> = { "₱": 39, ",": 16.5 }
/** 窗裡的一個數字往右佔多寬（px） */
const DIGIT_STEP = 37
/** 相鄰兩個字的描邊互疊多少（px） */
const CHAR_OVERLAP = 6
/** 一個字往右佔多寬（px） */
export const getClaimAllCharStep = (char: string) =>
  CHAR_STEPS[char] ?? DIGIT_STEP
/** 窗裡放金額的地方多寬（px） */
const AMOUNT_WIDTH = 302

/** 金額原本多寬（px） */
const getAmountWidth = (chars: string[]) =>
  sumBy(chars, getClaimAllCharStep) + CHAR_OVERLAP

/** 金額太長時整組縮多小，放得下就是 1 */
export const getClaimAllGlyphScale = (amount: number) =>
  Math.min(1, AMOUNT_WIDTH / getAmountWidth(getClaimAllChars(amount)))

/** 金額在窗裡畫出來多寬（px） */
export const getClaimAllAmountWidth = (amount: number) =>
  Math.min(AMOUNT_WIDTH, getAmountWidth(getClaimAllChars(amount)))

/** 窗裡的金額：左右中線在哪、上緣在哪、一個字多高（寬 390 時的 px） */
export const CLAIM_ALL_BIG = { x: 195, top: 408, height: 54 }
/** 看板與入口的金額：字多大、右緣與上下中線在哪（寬 390 時的 px） */
export const CLAIM_ALL_SMALL = {
  total: { size: 16, right: 340, y: 98.5 },
  unclaimed: { size: 16.5, right: 336, y: 227 },
}
/** 看板或入口的金額 */
type ClaimAllSmallPlace = keyof typeof CLAIM_ALL_SMALL
/** 看板與入口的一個字多寬，是字級的幾倍：數字、逗號與點 */
const SMALL_RATIO = { digit: 0.6445, mark: 0.2686 }

/** 看板與入口的一串字多寬，是字級的幾倍 */
const getSmallRatio = (text: string) =>
  sumBy(Array.from(text), (char) =>
    /\d/.test(char) ? SMALL_RATIO.digit : SMALL_RATIO.mark,
  )

/** 看板或入口現在的那串字：中心在哪、多寬（寬 390 時的 px） */
export const getClaimAllSpot = (value: number, place: ClaimAllSmallPlace) => {
  const { size, right, y } = CLAIM_ALL_SMALL[place]
  const width = size * getSmallRatio(formatThousand(value))
  return { x: right - width / 2, y, width }
}

/** 窗裡的金額整組移到哪、縮多小，才會疊在看板或入口的小字上；對齊的是小數點左邊那幾位，₱ 會多在外面 */
export const getClaimAllLanding = (
  amount: number,
  place: ClaimAllSmallPlace,
) => {
  const big = CLAIM_ALL_BIG
  const { size, right, y } = CLAIM_ALL_SMALL[place]
  const glyphScale = getClaimAllGlyphScale(amount)
  const chars = getClaimAllChars(amount)
  const [whole, cents] = formatThousand(amount).split(".")
  const bigWidth = glyphScale * sumBy(chars.slice(1), getClaimAllCharStep)
  const bigRight = (glyphScale * sumBy(chars, getClaimAllCharStep)) / 2
  const scale = (size * getSmallRatio(whole)) / bigWidth
  return {
    x: right - size * getSmallRatio(`.${cents}`) - scale * bigRight - big.x,
    y: y - (big.top + (big.height * glyphScale) / 2),
    scale,
  }
}

/** 慢放的倍率 */
export const CLAIM_ALL_SLOW_RATE = 0.25
/** 自動播的時候，先停多久再按領取全部（ms） */
export const CLAIM_ALL_LAG_MS = 700
/** 沒領到多久後可以再按（ms），入口剛好晃完 */
export const CLAIM_ALL_FAILED_MS = 380
/** 領完多久後回到可以領的樣子（ms） */
export const CLAIM_ALL_RESET_MS = 2400
/** 沒領到的提示停多久（ms） */
export const CLAIM_ALL_TOAST_MS = 2400
