import type { ResultWay } from "./plans"
import type { ResultPart } from "./plans/types"
import { formatThousand } from "@/utils/tool"
import { clamp, range, sum } from "lodash"

/** 手機畫面多寬（px），時間表裡的位移都照這個寬度寫 */
export const RESULT_PHONE_WIDTH = 390

/** 領取鈕離底框停好的位置多遠（px）、是底框的幾倍大 */
export const RESULT_BTN_SPOT = { x: 17, y: -28, scaleX: 0.465, scaleY: 0.652 }
/** 領取鈕離金幣停好的位置多遠（px） */
export const RESULT_COIN_SPOT = { x: 23.7, y: 14.9 }
/** 炸彈走到底框停好的位置要多遠（px） */
export const RESULT_TO_BAR = { x: -17, y: 31 }

/** 小鈕裡有幾個點 */
export const RESULT_DOT_COUNT = 3

/** 炸開時飛出去的小金幣：飛到多遠、最高多高（px）、多大、歪幾度、飛多久（ms） */
// prettier-ignore
export const RESULT_SHARDS = [
  { x: -162, y: -58, scale: 1.1, tilt: -140, ms: 560 },
  { x: -138, y: -128, scale: 0.8, tilt: -90, ms: 640 },
  { x: -96, y: -178, scale: 1, tilt: -60, ms: 700 },
  { x: -40, y: -206, scale: 0.7, tilt: -30, ms: 660 },
  { x: 46, y: -198, scale: 0.9, tilt: 40, ms: 700 },
  { x: 102, y: -172, scale: 0.75, tilt: 70, ms: 640 },
  { x: 144, y: -118, scale: 1.05, tilt: 110, ms: 680 },
  { x: 166, y: -48, scale: 0.8, tilt: 150, ms: 560 },
]

/** 會動的東西：在畫面上的 class & 給開發看的名稱 */
// prettier-ignore
export const RESULT_PARTS: { part: ResultPart; selector: string; label: string }[] = [
  { part: "button", selector: ".missionPage-card--main .missionPage-btnWrap", label: "領取鈕" },
  { part: "stack", selector: ".missionPage-card--main .missionPage-coin", label: "卡片上的金幣堆" },
  { part: "shade", selector: ".claimCharge-shade", label: "金幣底下的影子" },
  { part: "chip", selector: ".claimCharge-chip", label: "正在變形的領取鈕" },
  { part: "chipLeft", selector: ".claimCharge-half--left i", label: "領取鈕的左半" },
  { part: "chipRight", selector: ".claimCharge-half--right i", label: "領取鈕的右半" },
  { part: "chipText", selector: ".claimCharge-text", label: "領取鈕的字" },
  { part: "dots", selector: ".claimCharge-dots", label: "小鈕裡的三個點" },
  ...range(RESULT_DOT_COUNT).map((index) => ({
    part: `dot${index}` as const,
    selector: `.claimCharge-dots i:nth-child(${index + 1})`,
    label: `第 ${index + 1} 個點`,
  })),
  { part: "ball", selector: ".claimCharge-ball", label: "領取鈕收成的圓" },
  { part: "bomb", selector: ".claimCharge-bomb", label: "炸彈" },
  { part: "spark", selector: ".claimCharge-spark", label: "引信上的火花" },
  { part: "mask", selector: ".resultPhone-mask", label: "壓暗" },
  { part: "window", selector: ".resultWindow-body", label: "整個結果窗" },
  { part: "bar", selector: ".resultWindow-bar", label: "寫金額的底框" },
  { part: "barLeft", selector: ".resultWindow-half--left i", label: "底框的左半" },
  { part: "barRight", selector: ".resultWindow-half--right i", label: "底框的右半" },
  { part: "amount", selector: ".resultWindow-amount", label: "金額" },
  { part: "girls", selector: ".resultWindow-girls", label: "三位女生" },
  { part: "scene", selector: ".resultWindow-scene", label: "椰子樹與夕陽" },
  { part: "screen", selector: ".resultWindow-screen", label: "X-BOMB 螢幕" },
  { part: "rays", selector: ".resultWindow-rays", label: "放射光" },
  { part: "popCoin", selector: ".resultWindow-popCoin", label: "還在底框後面的金幣" },
  { part: "coin", selector: ".resultWindow-coin", label: "金幣" },
  { part: "coins", selector: ".resultWindow-coins", label: "後面那一枚與兩側的小金幣" },
  { part: "coinStars", selector: ".resultWindow-coinStars", label: "金幣旁的星光" },
  { part: "handStars", selector: ".resultWindow-handStars", label: "指尖的星光" },
  ...RESULT_SHARDS.map((_, index) => ({
    part: `shard${index}` as const,
    selector: `.claimCharge-shard:nth-child(${index + 1})`,
    label: `炸出去的第 ${index + 1} 枚小金幣`,
  })),
  { part: "card", selector: ".missionPage-card--main", label: "領的那一張任務卡" },
  { part: "next", selector: ".missionPage-card--next", label: "後面那一張任務卡" },
  { part: "toast", selector: ".resultPhone-toast", label: "沒領到的提示" },
]

/** 示範的任務卡：等級、流水目標、獎金 */
export type ResultMission = { level: number; target: number; reward: number }

/** 領哪一種金額：平常的 & 設計稿上那一個大的 */
export const RESULT_MISSIONS = {
  small: { level: 2, target: 5000, reward: 20 },
  large: { level: 16, target: 8000000, reward: 50020 },
} satisfies Record<string, ResultMission>
/** 後面那一張還沒達標的任務卡 */
export const RESULT_NEXT_MISSION: ResultMission = {
  level: 3,
  target: 10000,
  reward: 58,
}
/** 後面那一張已經投注多少 */
export const RESULT_NEXT_BET = 6200

/** 金額 → 結果窗上的字：整數不帶小數，不是整數就兩位 */
export const formatResultAmount = (amount: number) =>
  `+${formatThousand(amount, Number.isInteger(amount) ? 0 : 2)}`

/** 金額的字 32px 時，一個字多寬（px）；沒列的都是數字 */
const CHAR_WIDTHS: Record<string, number> = { "+": 22, ",": 10, ".": 10 }
const DIGIT_WIDTH = 21
/** 底框裡放得下多寬的金額（px） */
const AMOUNT_MAX_WIDTH = 192
/** 金額從幾倍大蓋下來：最少 & 最多 */
const STAMP_SCALE = { min: 1.15, max: 1.7 }

/** 金額的字 32px 時整串多寬（px） */
const getAmountWidth = (amount: number) =>
  sum(
    Array.from(
      formatResultAmount(amount),
      (char) => CHAR_WIDTHS[char] ?? DIGIT_WIDTH,
    ),
  )

/** 金額太長時整串縮多小，放得下就是 1 */
export const getResultAmountScale = (amount: number) =>
  Math.min(1, AMOUNT_MAX_WIDTH / getAmountWidth(amount))

/** 金額從幾倍大蓋下來：越長的起點越小，不撐出底框 */
export const getResultStampScale = (amount: number) =>
  clamp(
    AMOUNT_MAX_WIDTH / getAmountWidth(amount),
    STAMP_SCALE.min,
    STAMP_SCALE.max,
  )

/** 這一次領取：後端多久回（ms）、領到多少、有沒有領到 */
export type ResultAsk = { replyMs: number; amount: number; isClaimed: boolean }

/** 對照頁：站穩後多久當作點了一下（ms） */
export const RESULT_TAP_LAG_MS = 900
/** 沒有點的話，站穩後多久自己關（ms） */
export const RESULT_AUTO_CLOSE_MS = 2500
/** 結果最久等多久（ms），超過就停在當下的樣子 */
export const RESULT_WAIT_MAX_MS = 10000
/** 沒領到的提示停多久（ms） */
export const RESULT_TOAST_MS = 3000
/** 領完多久後回到可以領的樣子（ms） */
export const RESULT_RESET_MS = 1600
/** 重播、換做法時，先停多久再自己按下去（ms） */
export const RESULT_PRESS_LAG_MS = 500

/**
 * 走到哪一步：
 * idle → 可以領
 * waiting → 等結果
 * back → 沒領到，正在變回領取鈕
 * open → 結果窗正在打開
 * shown → 結果窗站穩了
 * leaving → 正在收窗
 * claimed → 收完了，那一張已經領走
 **/
export type ResultPhase =
  "idle" | "waiting" | "back" | "open" | "shown" | "leaving" | "claimed"

/** 四種做法，順序即編號；note 是卡片旁欄的一句話 */
export const RESULT_OPTIONS: {
  value: ResultWay
  label: string
  note: string
}[] = [
  {
    value: "bomb",
    label: "點燃炸彈",
    note: "按鈕變成點燃的炸彈，領到就炸開結果彈窗，沒領到就熄火",
  },
  {
    value: "coin",
    label: "收成金幣",
    note: "按鈕變成金幣，在原位小跳著等，領到就跳起來砸開結果彈窗",
  },
  {
    value: "mini",
    label: "縮成小鈕",
    note: "按鈕縮小、三個點輪流跳，領到就翻面打開成結果彈窗，沒領到就變回來",
  },
  {
    value: "now",
    label: "現在這版",
    note: "等的時候按鈕只有變淡，領到才長成結果彈窗",
  },
]

/** 這一次怎麼播 */
export type ResultTrial = {
  label: string
  /** 播放速度 */
  rate: number
  /** 後端多久回（ms） */
  replyMs: number
  /** 有沒有領到 */
  isClaimed: boolean
}

/** 重播、換做法、自己按時怎麼播 */
export const RESULT_NORMAL: ResultTrial = {
  label: "重播",
  rate: 1,
  replyMs: 1000,
  isClaimed: true,
}

/** 卡片上可以按的幾種播法 */
export const RESULT_TRIALS: ResultTrial[] = [
  { ...RESULT_NORMAL, label: "慢放", rate: 0.25 },
  { ...RESULT_NORMAL, label: "秒回", replyMs: 100 },
  { ...RESULT_NORMAL, label: "等 3 秒", replyMs: 3000 },
  { ...RESULT_NORMAL, label: "沒領到", isClaimed: false },
]
