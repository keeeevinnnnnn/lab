import {
  buildClaimOpen,
  type ClaimWindowPlan,
} from "../../ClaimBankDemo/components/ClaimAllWindow/plans"
import { joinResultScenes } from "../../ClaimResultDemo/plans/scenes"
import type { ResultScene } from "../../ClaimResultDemo/plans/types"
import { CHEST_WAY } from "./chest"
import { COIN_WAY } from "./coin"
import { MINI_WAY } from "./mini"
import { NOW_WAY } from "./now"
import { PIG_MS } from "./shared"
import type { FeaturedAsk, FeaturedWayPlan } from "./types"

/**
 * 按下領取全部後，用什麼等結果：
 * coin → 按鈕變成金幣，原地小跳
 * chest → 寶箱往外冒金幣
 * mini → 裝著三個點的小鈕
 * now → 沒有變化
 **/
export type FeaturedWay = "coin" | "chest" | "mini" | "now"

/** 每一種做法怎麼等、怎麼接上一鍵領取的窗、怎麼變回來 */
export const FEATURED_WAYS: Record<FeaturedWay, FeaturedWayPlan> = {
  coin: COIN_WAY,
  chest: CHEST_WAY,
  mini: MINI_WAY,
  now: NOW_WAY,
}

/** 從按下領取全部到最後的完整時間表 */
export type FeaturedPlan = {
  scene: ResultScene
  /** 接上結果的那一刻（ms） */
  goAt: number
  /** 領到看得到第一關入帳、沒領到跳提示（ms） */
  readAt: number
  /** 可以按 Confirm、沒領到可以再按（ms） */
  readyAt: number
  /** 加成總額（ms），沒領到就沒有 */
  totalAt?: number
  /** 一鍵領取的窗，在接上結果那一刻打開；沒領到就沒有，第一枚由外面掉進去時不寫 */
  claim?: ClaimWindowPlan
  /** 全部播完（ms） */
  endAt: number
}

/** 沒領到：最後停多久讓人看提示（ms） */
const FAIL_REST_MS = 700

/** 某一種做法的完整時間表：等 → 領到就開窗加完，沒領到就變回按鈕 */
export const buildFeaturedPlan = (
  way: FeaturedWay,
  { replyMs, isClaimed, rewards }: FeaturedAsk,
): FeaturedPlan => {
  const plan = FEATURED_WAYS[way]
  const goAt = plan.getGoAt(replyMs, isClaimed)
  const waiting = plan.wait(goAt)
  if (!isClaimed) {
    const { toastMs, readyMs, doneMs } = plan.getFailTiming(goAt)
    return {
      scene: joinResultScenes(waiting, plan.fail(goAt), goAt),
      goAt,
      readAt: goAt + toastMs,
      readyAt: goAt + readyMs,
      endAt: goAt + doneMs + FAIL_REST_MS,
    }
  }
  const opened = buildClaimOpen(rewards)
  const claim = plan.isCarried
    ? { ...opened, drops: [{}, ...opened.drops.slice(1)] }
    : opened
  return {
    scene: joinResultScenes(waiting, plan.open(goAt), goAt),
    goAt,
    readAt: goAt + PIG_MS,
    readyAt: goAt + claim.readyAt,
    totalAt: goAt + claim.lastAt,
    claim,
    endAt: goAt + claim.endAt,
  }
}
