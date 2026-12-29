import type { ClaimReward } from "./components/ClaimAllWindow/constants"
import { formatThousand } from "@/utils/tool"
import { range } from "lodash"

/**
 * 走到哪一步：
 * idle → 可以按領取全部
 * waiting → 等後端
 * open → 窗開著
 * leaving → 窗正在離開，錢進看板
 * claimed → 全部領完
 **/
export type ClaimBankPhase = "idle" | "waiting" | "open" | "leaving" | "claimed"

/** 每一關的流水目標與獎金，第一個是 Lv.1；18 關全領剛好是設計稿的 ₱1,000,000 */
// prettier-ignore
const LEVELS: { target: number; reward: number }[] = [
  { target: 1000, reward: 8 },
  { target: 5000, reward: 20 },
  { target: 10000, reward: 58 },
  { target: 25000, reward: 128 },
  { target: 60000, reward: 288 },
  { target: 100000, reward: 588 },
  { target: 200000, reward: 1088 },
  { target: 350000, reward: 2888 },
  { target: 500000, reward: 5888 },
  { target: 800000, reward: 8888 },
  { target: 1000000, reward: 12888 },
  { target: 1500000, reward: 18888 },
  { target: 2000000, reward: 28888 },
  { target: 3000000, reward: 48888 },
  { target: 5000000, reward: 88888 },
  { target: 8000000, reward: 128888 },
  { target: 12000000, reward: 188888 },
  { target: 20000000, reward: 463942 },
]

/** 從 Lv.1 連著 count 關 */
const listLevels = (count: number) => range(1, count + 1)

/**
 * 一次領幾關：
 * max → 18 關
 * eight → 8 關
 * three → 3 關
 * one → 1 關
 * skip → 跳號
 **/
export type ClaimBankCount = "max" | "eight" | "three" | "one" | "skip"

/** 卡片上可以換的關數：領哪幾關 */
// prettier-ignore
export const CLAIM_BANK_COUNTS: { value: ClaimBankCount; label: string; note: string; levels: number[] }[] = [
  { value: "max", label: "18 關", note: "全部領滿，剛好是設計稿的 ₱1,000,000；再多關也在 2.5 秒內播完", levels: listLevels(LEVELS.length) },
  { value: "eight", label: "8 關", note: "中間越接越快，2.2 秒播完", levels: listLevels(8) },
  { value: "three", label: "3 關", note: "最常見的情況，放慢到 1.9 秒，每一關都看得清", levels: listLevels(3) },
  { value: "one", label: "1 關", note: "掉一枚金幣，牌再跳進去炸出海報，1.4 秒播完", levels: [6] },
  { value: "skip", label: "跳號", note: "只出現有領到的那幾關：3、5、8", levels: [3, 5, 8] },
]

/** 這幾關各領多少 */
export const getClaimRewards = (levels: number[]): ClaimReward[] =>
  levels.map((level) => ({ level, amount: LEVELS[level - 1].reward }))

/** 活動頁上的一張任務卡 */
export type ClaimPageCard = {
  /** 第幾關 */
  level: number
  /** 獎金 */
  reward: number
  /** 流水目標 */
  target: number
  /** 可以領 */
  isClaimable: boolean
}

/** 活動頁露出幾張任務卡 */
export const CLAIM_PAGE_CARDS = 4

/** 露出來的任務卡：可以領的排前面，不夠就補後面還沒達標的 */
export const getClaimPageCards = (levels: number[]): ClaimPageCard[] => {
  const rest = listLevels(LEVELS.length).filter(
    (level) => level > Math.max(...levels),
  )
  return [...levels, ...rest].slice(0, CLAIM_PAGE_CARDS).map((level) => ({
    level,
    ...LEVELS[level - 1],
    isClaimable: levels.includes(level),
  }))
}

/** 看板會跑的金額切成幾格 */
export const CLAIM_PAGE_ROLL_STEPS = 16

/** 看板的金額從多少跑到多少，每一格是什麼字；前面快後面慢 */
export const getClaimPageRoll = (from: number, to: number) =>
  range(CLAIM_PAGE_ROLL_STEPS + 1).map((step) => {
    const done = 1 - (1 - step / CLAIM_PAGE_ROLL_STEPS) ** 3
    return `₱${formatThousand(from + (to - from) * done, 0)}`
  })

/** 這一次怎麼播 */
export type ClaimBankTrial = {
  label: string
  /** 旁欄的說明，沒有就看關數的 */
  note?: string
  /** 播放速度 */
  rate: number
  /** 後端多久回（ms） */
  replyMs: number
  /** 有沒有領到 */
  isClaimed: boolean
  /** 沒加完就按 Confirm */
  isEarly?: boolean
}

/** 重播、換關數、自己按時怎麼播 */
export const CLAIM_BANK_NORMAL: ClaimBankTrial = {
  label: "重播",
  rate: 1,
  replyMs: 300,
  isClaimed: true,
}

/** 卡片上可以按的幾種播法，哪一種關數都能用 */
// prettier-ignore
export const CLAIM_BANK_TRIALS: ClaimBankTrial[] = [
  { ...CLAIM_BANK_NORMAL, label: "慢放", rate: 0.25 },
  { ...CLAIM_BANK_NORMAL, label: "提早按", note: "沒加完就按 Confirm，直接換成總額再關窗", isEarly: true },
  { ...CLAIM_BANK_NORMAL, label: "等 3 秒", note: "等太久時，可以領的任務卡由下往上輪流抬起來", replyMs: 3000 },
  { ...CLAIM_BANK_NORMAL, label: "沒領到", note: "不開窗，看板晃一下，跳提示", replyMs: 1000, isClaimed: false },
]

/** 自動播的時候，先停多久再按領取全部（ms） */
export const CLAIM_BANK_LAG_MS = 700
/** 提早按：窗開了多久就按 Confirm（ms） */
export const CLAIM_BANK_EARLY_MS = 700
/** 領完多久後回到可以領的樣子（ms） */
export const CLAIM_BANK_RESET_MS = 2400
/** 沒領到的提示停多久（ms） */
export const CLAIM_BANK_TOAST_MS = 2400
