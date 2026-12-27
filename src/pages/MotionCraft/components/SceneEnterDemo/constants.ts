/**
 * 會員怎麼進來的：
 * first → 當天第一次
 * again → 當天再進來
 * empty → 當天再進來，能領的都領完了
 **/
export type SceneVisit = "first" | "again" | "empty"

/** 可以看哪幾種進來 */
export const SCENE_VISITS: { value: SceneVisit; label: string }[] = [
  { value: "first", label: "第一次" },
  { value: "again", label: "再進來" },
  { value: "empty", label: "領完了" },
]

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
 * topUp → 去充值
 * play → 流水還沒到
 * claimed → 今天領過了
 **/
export type SceneMissionStatus = "claim" | "topUp" | "play" | "claimed"

/** 各狀態按鈕上的字 */
export const SCENE_BTN_TEXT: Record<SceneMissionStatus, string> = {
  claim: "CLAIM",
  topUp: "TOP UP",
  play: "PLAY",
  claimed: "CLAIMED",
}

/** 進頁面前今天已經領了多少 */
export const SCENE_CLAIMED_BEFORE = 128

/** 離任務重置還有多久（ms） */
export const SCENE_RESET_MS = (8 * 3600 + 24 * 60 + 16) * 1000

/** 只領一筆飛幾枚 */
export const SCENE_COINS_ONE = 3
/** 一次領多筆飛幾枚 */
export const SCENE_COINS_ALL = 7

/** 這幾級的獎金合計 */
export const sumSceneRewards = (levels: number[]) =>
  SCENE_MISSIONS.filter((mission) => levels.includes(mission.value)).reduce(
    (sum, mission) => sum + mission.reward,
    0,
  )

/** 把一筆金額拆給幾枚：第 index 枚帶走多少，全部加起來剛好是總額 */
export const getSceneCoinShare = (
  total: number,
  count: number,
  index: number,
) =>
  Math.round((total * (index + 1)) / count) -
  Math.round((total * index) / count)

/** 任務卡：等級、是不是充值任務、當前與目標、獎金、按鈕 */
// prettier-ignore
export const SCENE_MISSIONS: { value: number; isTopUp: boolean; current: number; target: number; reward: number; status: SceneMissionStatus }[] = [
  { value: 1, isTopUp: true, current: 500, target: 500, reward: 18, status: "claim" },
  { value: 2, isTopUp: false, current: 3000, target: 3000, reward: 38, status: "claim" },
  { value: 3, isTopUp: false, current: 6200, target: 10000, reward: 88, status: "play" },
  { value: 4, isTopUp: true, current: 500, target: 2000, reward: 128, status: "topUp" },
  { value: 5, isTopUp: false, current: 6200, target: 50000, reward: 288, status: "play" },
  { value: 6, isTopUp: false, current: 6200, target: 100000, reward: 588, status: "play" },
  { value: 7, isTopUp: true, current: 500, target: 10000, reward: 888, status: "topUp" },
  { value: 8, isTopUp: false, current: 6200, target: 500000, reward: 1888, status: "play" },
]

/** 一進來就能領的等級 */
export const SCENE_CLAIMABLE = SCENE_MISSIONS.filter(
  (mission) => mission.status === "claim",
).map((mission) => mission.value)
