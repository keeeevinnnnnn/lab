import { sumBy } from "lodash"

/** 慢放用幾倍速 */
export const SCENE_SLOW_RATE = 0.2

/** 載入畫面拆成的上下兩半 */
export const SCENE_HALVES = ["top", "bottom"] as const

/** 載入進度一步一步推到滿：第幾毫秒、推到多少 */
// prettier-ignore
export const SCENE_LOADING_STEPS: { at: number; percent: number }[] = [
  { at: 0, percent: 22 },
  { at: 140, percent: 48 },
  { at: 300, percent: 76 },
  { at: 460, percent: 100 },
]

/**
 * 任務卡的按鈕：
 * claim → 可以領
 * bet → 流水還沒到
 * claimed → 今天領過了
 **/
export type SceneMissionStatus = "claim" | "bet" | "claimed"

/** 一張任務卡：等級、流水目標、獎金、有沒有加碼牌、狀態 */
export type SceneMission = {
  value: number
  target: number
  reward: number
  hasBonus: boolean
  status: SceneMissionStatus
}

/** 各狀態按鈕上的字 */
export const SCENE_BTN_TEXT: Record<SceneMissionStatus, string> = {
  claim: "Claim",
  bet: "Bet",
  claimed: "Claimed",
}

/**
 * 進頁面前今天領過了沒：
 * claimed → 領過
 * fresh → 還沒領
 **/
export type SceneBefore = "claimed" | "fresh"

/** 卡片上可以換：進頁面前今天領過了沒 */
export const SCENE_BEFORE_OPTIONS: { value: SceneBefore; label: string }[] = [
  { value: "claimed", label: "今天領過" },
  { value: "fresh", label: "還沒領" },
]

/** 離任務重置還有多久（ms） */
export const SCENE_RESET_MS = (10 * 3600 + 9 * 60 + 23) * 1000

/** 只領一筆飛幾枚 */
export const SCENE_COINS_ONE = 3
/** 一次領多筆飛幾枚 */
export const SCENE_COINS_ALL = 7

/** 現在的流水 */
export const SCENE_BET = 49600

/** 任務卡，由上到下；今天領過的排最後 */
// prettier-ignore
const MISSIONS: SceneMission[] = [
  { value: 2, target: 5000, reward: 20, hasBonus: true, status: "claim" },
  { value: 3, target: 10000, reward: 58, hasBonus: true, status: "claim" },
  { value: 4, target: 25000, reward: 128, hasBonus: false, status: "claim" },
  { value: 5, target: 60000, reward: 288, hasBonus: false, status: "bet" },
  { value: 6, target: 100000, reward: 588, hasBonus: false, status: "bet" },
  { value: 7, target: 200000, reward: 888, hasBonus: false, status: "bet" },
  { value: 8, target: 350000, reward: 1888, hasBonus: false, status: "bet" },
  { value: 9, target: 500000, reward: 2888, hasBonus: false, status: "bet" },
  { value: 10, target: 800000, reward: 3888, hasBonus: false, status: "bet" },
  { value: 11, target: 1000000, reward: 5888, hasBonus: false, status: "bet" },
  { value: 12, target: 1500000, reward: 8888, hasBonus: false, status: "bet" },
  { value: 13, target: 2000000, reward: 12888, hasBonus: false, status: "bet" },
  { value: 14, target: 3000000, reward: 18888, hasBonus: false, status: "bet" },
  { value: 15, target: 5000000, reward: 28888, hasBonus: false, status: "bet" },
  { value: 16, target: 8000000, reward: 58888, hasBonus: false, status: "bet" },
  { value: 1, target: 1000, reward: 8, hasBonus: false, status: "claimed" },
]

/** 某一種情況的任務卡，還沒領的時候 Lv.1 能領、排最前面 */
export const SCENE_MISSIONS: Record<SceneBefore, SceneMission[]> = {
  claimed: MISSIONS,
  fresh: [
    ...MISSIONS.filter(({ status }) => status === "claimed").map((mission) => ({
      ...mission,
      status: "claim" as const,
    })),
    ...MISSIONS.filter(({ status }) => status !== "claimed"),
  ],
}

/** 進頁面前今天已經領了多少 */
export const getSceneBefore = (before: SceneBefore) =>
  sumBy(
    SCENE_MISSIONS[before].filter(({ status }) => status === "claimed"),
    "reward",
  )

/** 還能領的等級 */
export const getSceneClaimable = (
  missions: SceneMission[],
  claimed: number[],
) =>
  missions
    .filter(
      ({ value, status }) => status === "claim" && !claimed.includes(value),
    )
    .map(({ value }) => value)

/** 這幾級的獎金合計 */
export const sumSceneRewards = (levels: number[]) =>
  sumBy(
    MISSIONS.filter(({ value }) => levels.includes(value)),
    "reward",
  )

/** 把一筆金額拆給幾枚：第 index 枚帶走多少，全部加起來剛好是總額 */
export const getSceneCoinShare = (
  total: number,
  count: number,
  index: number,
) =>
  Math.round((total * (index + 1)) / count) -
  Math.round((total * index) / count)
