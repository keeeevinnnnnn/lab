import type { ClaimReward } from "../../ClaimBankDemo/components/ClaimAllWindow/constants"
import type {
  ResultFailTiming,
  ResultScene,
} from "../../ClaimResultDemo/plans/types"

/** 要一份完整時間表時給的條件 */
export type FeaturedAsk = {
  /** 後端多久回（ms） */
  replyMs: number
  /** 有沒有領到 */
  isClaimed: boolean
  /** 領到哪幾關、各領多少 */
  rewards: ClaimReward[]
}

/** 一種做法：按下領取全部後怎麼等、領到怎麼接上一鍵領取的窗、沒領到怎麼變回來 */
export type FeaturedWayPlan = {
  /** 第一關那一枚由外面的金幣掉進小豬，窗自己的不畫 */
  isCarried: boolean
  /** 結果在 replyMs 回來，哪一刻接下去（ms）；都從按下去算起 */
  getGoAt: (replyMs: number, isClaimed: boolean) => number
  /** 按下去之後一直等，直到 until；從按下去算起 */
  wait: (until: number) => ResultScene
  /** 領到，窗在這一刻打開；從接上結果那一刻算起 */
  open: (heardAt: number) => ResultScene
  /** 沒領到；從接上結果那一刻算起 */
  fail: (heardAt: number) => ResultScene
  /** 沒領到之後的時刻 */
  getFailTiming: (heardAt: number) => ResultFailTiming
  /** 給開發看的規則：等的時候、領到、沒領到 */
  rules: { wait: string; open: string; fail: string }
}
