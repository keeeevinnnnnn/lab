import { range } from "lodash"

/**
 * 窗裡的等級標籤怎麼呈現：
 * belt → 傳送帶
 * swap → 一塊牌一直換
 * grid → 全部排開
 * rest → 最多加三次
 **/
export type LevelWay = "belt" | "swap" | "grid" | "rest"

/** 最多幾關 */
const LEVEL_MAX = 17
/** 每一關領多少，第一個是 Lv.1 */
// prettier-ignore
const LEVEL_REWARDS = [18, 38, 88, 128, 288, 588, 888, 1888, 2888, 3888, 5888, 8888, 12888, 18888, 28888, 38888, 58888]

/** 這幾關各領多少 */
export const getLevelShares = (levels: number[]) =>
  levels.map((level) => LEVEL_REWARDS[level - 1])

/** 從 Lv.1 連著 count 關 */
const listLevels = (count: number) => range(1, count + 1)

/**
 * 卡片上可以換的幾種情況：
 * max → 17 關
 * eight → 8 關
 * three → 3 關
 * one → 1 關
 * skip → 跳號
 **/
export type LevelCase = "max" | "eight" | "three" | "one" | "skip"

/** 卡片上可以換的幾種情況：領哪幾關 */
// prettier-ignore
export const LEVEL_CASES: { value: LevelCase; label: string; note: string; levels: number[] }[] = [
  { value: "max", label: "17 關", note: "前面看得清，中間越加越快，最後一關重重落下", levels: listLevels(LEVEL_MAX) },
  { value: "eight", label: "8 關", note: "關數少就早點播完，不拖到 2.5 秒", levels: listLevels(8) },
  { value: "three", label: "3 關", note: "最常見的情況，每一關都看得清", levels: listLevels(3) },
  { value: "one", label: "1 關", note: "沒有東西要加，直接是總額，不放等級標籤", levels: [1] },
  { value: "skip", label: "跳號", note: "只出現有領到的那幾關：3、5、8", levels: [3, 5, 8] },
]
/** 沒加完就按 CONFIRM 時的說明 */
export const LEVEL_EARLY_NOTE = "沒加完就按 CONFIRM，剩下的一口氣加完再關窗"

/** 後端多久回（ms） */
export const LEVEL_REPLY_MS = 200
/** 慢放的倍率 */
export const LEVEL_SLOW_RATE = 0.25
/** 自動播的時候，先停多久再按領取（ms） */
export const LEVEL_CLAIM_LAG_MS = 700
/** 提早按：能按之後，走到全部的幾成就按 CONFIRM */
export const LEVEL_EARLY_AT = 0.3
/** 領完多久後回到可以領的樣子（ms） */
export const LEVEL_RESET_MS = 2400
