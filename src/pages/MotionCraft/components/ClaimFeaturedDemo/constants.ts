import {
  type ClaimPageCard,
  getClaimPageCards,
} from "../ClaimBankDemo/constants"
import { RESULT_DOT_COUNT } from "../ClaimResultDemo/constants"
import type { ResultPart } from "../ClaimResultDemo/plans/types"
import type { FeaturedWay } from "./plans"
import { range } from "lodash"

/** 手機畫面多寬（px），時間表裡的位移都照這個寬度寫 */
export const FEATURED_PHONE_WIDTH = 390

/** 寶箱往外冒的金幣有幾枚 */
export const FEATURED_POP_COUNT = 3

/** 會動的一樣東西 */
export type FeaturedPart = {
  part: ResultPart
  /** 在畫面上的 class */
  selector: string
  /** 給開發看的名稱 */
  label: string
  /** 只切換畫不畫，它自己的不透明度由窗管 */
  isSwitch?: boolean
}

/** 會動的東西 */
// prettier-ignore
export const FEATURED_PARTS: FeaturedPart[] = [
  { part: "card", selector: ".featuredPage-card--all", label: "一鍵領取卡" },
  { part: "button", selector: ".featuredPage-btnWrap", label: "領取鈕" },
  { part: "mask", selector: ".featuredPhone-mask", label: "壓暗" },
  { part: "shade", selector: ".featuredCharge-shade", label: "金幣底下的影子" },
  { part: "chip", selector: ".featuredCharge-chip", label: "正在變形的領取鈕" },
  { part: "chipLeft", selector: ".featuredCharge-half--left i", label: "領取鈕的左半" },
  { part: "chipRight", selector: ".featuredCharge-half--right i", label: "領取鈕的右半" },
  { part: "chipText", selector: ".featuredCharge-text", label: "領取鈕的字" },
  { part: "dots", selector: ".featuredCharge-dots", label: "小鈕裡的三個點" },
  ...range(RESULT_DOT_COUNT).map((index) => ({
    part: `dot${index}` as const,
    selector: `.featuredCharge-dots i:nth-child(${index + 1})`,
    label: `小鈕裡的第 ${index + 1} 個點`,
  })),
  { part: "bar", selector: ".featuredCharge-level", label: "小鈕翻成的等級牌" },
  { part: "window", selector: ".claimAllWindow-levels", label: "窗自己的等級牌", isSwitch: true },
  { part: "ball", selector: ".featuredCharge-ball", label: "領取鈕收成的圓" },
  ...range(FEATURED_POP_COUNT).map((index) => ({
    part: `shard${index}` as const,
    selector: `.featuredCharge-pop:nth-child(${index + 1})`,
    label: `寶箱冒出來的第 ${index + 1} 枚金幣`,
  })),
  { part: "coin", selector: ".featuredCharge-coin:not(.featuredCharge-coin--chest)", label: "按鈕變成的金幣" },
  { part: "popCoin", selector: ".featuredCharge-coin--chest", label: "寶箱跳進小豬的金幣" },
  { part: "toast", selector: ".featuredPhone-toast", label: "沒領到的提示" },
]

/**
 * 走到哪一步：
 * idle → 可以領
 * waiting → 等結果
 * back → 沒領到，正在變回領取鈕
 * open → 一鍵領取的窗開著
 * leaving → 窗正在離開，領完的卡沉下去
 * claimed → 收完了，後面的卡補上來
 **/
export type FeaturedPhase =
  "idle" | "waiting" | "back" | "open" | "leaving" | "claimed"

/** 四種做法，順序即編號；note 是卡片旁欄的一句話 */
export const FEATURED_OPTIONS: {
  value: FeaturedWay
  label: string
  note: string
}[] = [
  {
    value: "mini",
    label: "縮成小鈕",
    note: "按鈕縮小，三個點輪流跳；領到被小豬頂上去，翻成第一關的等級牌",
  },
  {
    value: "coin",
    label: "收成金幣",
    note: "按鈕變成金幣，在原位小跳著等，領到就跳進小豬，當第一關那一枚",
  },
  {
    value: "chest",
    label: "寶箱冒金幣",
    note: "按鈕只變淡，寶箱一枚一枚往外冒金幣，領到就跳一枚進小豬",
  },
  {
    value: "now",
    label: "現在這版",
    note: "等的時候畫面沒有變化，結果回來才開窗",
  },
]

/**
 * 一次領幾關：
 * max → 18 關
 * three → 3 關
 * one → 1 關
 **/
export type FeaturedCount = "max" | "three" | "one"

/** 任務一共幾關 */
const LEVEL_COUNT = 18

/** 可以換的關數：領哪幾關 */
export const FEATURED_COUNTS: {
  value: FeaturedCount
  label: string
  levels: number[]
}[] = [
  { value: "three", label: "3 關", levels: [1, 2, 3] },
  { value: "max", label: "18 關", levels: range(1, LEVEL_COUNT + 1) },
  { value: "one", label: "1 關", levels: [6] },
]

/** 領完之後露出來的一張任務卡 */
export type FeaturedCard = ClaimPageCard & {
  /** 已經投注多少 */
  bet: number
  /** 已經領走 */
  isDone: boolean
}

/** 下一關已經投注到幾成 */
const NEXT_BET_RATIO = 0.62

/** 一鍵領取卡旁邊的任務卡：before 是領之前露出來的，after 是領完後補上來的；全部領完就只剩已領的 */
export const getFeaturedCards = (levels: number[]) => {
  const claimed = getClaimPageCards(levels).slice(0, 2)
  const nextLevel = Math.max(...levels) + 1
  const isAllDone = nextLevel > LEVEL_COUNT
  const rest = isAllDone ? claimed : getClaimPageCards([nextLevel]).slice(0, 2)
  const [first] = claimed
  return {
    isAllDone,
    before: { ...first, bet: first.target, isDone: false },
    after: rest.map((card, index): FeaturedCard => ({
      ...card,
      isClaimable: false,
      bet: isAllDone ? card.target : card.target * (index ? 0 : NEXT_BET_RATIO),
      isDone: isAllDone,
    })),
  }
}

/** 結果最久等多久（ms），超過就停在當下的樣子 */
export const FEATURED_WAIT_MAX_MS = 10000
/** 沒領到的提示停多久（ms） */
export const FEATURED_TOAST_MS = 3000
/** 領完多久後回到可以領的樣子（ms） */
export const FEATURED_RESET_MS = 1800
/** 重播、換做法時，先停多久再自己按下去（ms） */
export const FEATURED_PRESS_LAG_MS = 500
/** 提早按：窗開了多久就按 Confirm（ms） */
export const FEATURED_EARLY_MS = 700

/** 這一次怎麼播 */
export type FeaturedTrial = {
  label: string
  /** 旁欄的說明，沒有就看做法的 */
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

/** 重播、換做法、自己按時怎麼播 */
export const FEATURED_NORMAL: FeaturedTrial = {
  label: "重播",
  rate: 1,
  replyMs: 1000,
  isClaimed: true,
}

/** 卡片上可以按的幾種播法 */
// prettier-ignore
export const FEATURED_TRIALS: FeaturedTrial[] = [
  { ...FEATURED_NORMAL, label: "慢放", rate: 0.25 },
  { ...FEATURED_NORMAL, label: "秒回", replyMs: 100 },
  { ...FEATURED_NORMAL, label: "等 3 秒", replyMs: 3000 },
  { ...FEATURED_NORMAL, label: "沒領到", note: "不開窗，變回按鈕並跳提示，可以馬上再按", isClaimed: false },
  { ...FEATURED_NORMAL, label: "提早按", note: "沒加完就按 Confirm，直接換成總額再關窗", isEarly: true },
]
