import type { ClaimAsk } from "./detail/tracks"
import { sumBy } from "lodash"

/**
 * 領取送出後，後端怎麼回：
 * fast → 很快就領到
 * slow → 等一下才領到
 * fail → 沒領到
 **/
export type ClaimCoinReply = "fast" | "slow" | "fail"

/**
 * 任務卡的階段：
 * idle → 可以領
 * playing → 正在領
 * claimed → 已領
 **/
export type ClaimCoinPhase = "idle" | "playing" | "claimed"

/** 後端的三種回法 */
// prettier-ignore
export const CLAIM_COIN_REPLIES: { value: ClaimCoinReply; label: string; note: string; ask: ClaimAsk }[] = [
  { value: "fast", label: "馬上領到", note: "空中分開，金幣直衝進看板", ask: { replyMs: 200, isClaimed: true } },
  { value: "slow", label: "1.5 秒後領到", note: "還沒領到前，在空中慢慢翻", ask: { replyMs: 1500, isClaimed: true } },
  { value: "fail", label: "沒領到", note: "掉回原位變回按鈕，可以再按", ask: { replyMs: 1000, isClaimed: false } },
]

/** 任務卡：等級、流水目標、獎金、有沒有加碼牌 */
export type ClaimCoinMission = {
  level: number
  target: number
  reward: number
  hasBonus: boolean
}

/** 現在的流水 */
export const CLAIM_COIN_BET = 49600
/** 可以領的三張任務卡，由上到下 */
export const CLAIM_COIN_MISSIONS: ClaimCoinMission[] = [
  { level: 2, target: 5000, reward: 20, hasBonus: true },
  { level: 3, target: 10000, reward: 58, hasBonus: true },
  { level: 4, target: 25000, reward: 128, hasBonus: false },
]
/** 這一關可以領多少 */
const CLAIM_COIN_AMOUNT = CLAIM_COIN_MISSIONS[0].reward
/** 領之前，全部還能領多少 */
export const CLAIM_COIN_ALL = sumBy(CLAIM_COIN_MISSIONS, "reward")
/** 領之前，今天已經領了多少 */
export const CLAIM_COIN_TODAY = 8
/** 領到後，今天一共領了多少 */
export const CLAIM_COIN_TODAY_AFTER = CLAIM_COIN_TODAY + CLAIM_COIN_AMOUNT
/** 全部還能領多少：領之前 & 領到後 */
export const CLAIM_COIN_UNCLAIMED: [before: number, after: number] = [
  CLAIM_COIN_ALL,
  CLAIM_COIN_ALL - CLAIM_COIN_AMOUNT,
]
/** 看板上的重置倒數 */
export const CLAIM_COIN_RESET_TEXT = "10:09:23"

/** 金幣的厚度由幾層圓片疊出來，每一層離中心多遠 */
export const CLAIM_COIN_RIMS = [-1.5, -0.5, 0.5, 1.5]

/** 按重播、慢放或換回法後，隔多久自己按下去（ms） */
export const CLAIM_COIN_PRESS_MS = 400
/** 慢放的倍率 */
export const CLAIM_COIN_SLOW_RATE = 0.2
/** 領完多久後回到可以領的樣子（ms） */
export const CLAIM_COIN_RESET_MS = 2600
/** 沒領到的提示停多久（ms） */
export const CLAIM_COIN_TOAST_MS = 2400
