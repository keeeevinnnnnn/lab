import {
  getResultStampScale,
  RESULT_TAP_LAG_MS,
  type ResultAsk,
} from "../constants"
import { BOMB_WAY } from "./bomb"
import { COIN_WAY } from "./coin"
import { MINI_WAY } from "./mini"
import { NOW_WAY } from "./now"
import { joinResultScenes } from "./scenes"
import { RESULT_CLOSE, RESULT_CLOSE_MS } from "./shared"
import type { ResultScene, ResultWayPlan } from "./types"

/**
 * 按下領取後，按鈕變成什麼來等結果：
 * bomb → 點燃的炸彈
 * coin → 原地小跳的金幣
 * mini → 裝著三個點的小鈕
 * now → 不變形，只變淡
 **/
export type ResultWay = "bomb" | "coin" | "mini" | "now"

/** 每一種做法怎麼等、怎麼打開、怎麼變回來 */
export const RESULT_WAYS: Record<ResultWay, ResultWayPlan> = {
  bomb: BOMB_WAY,
  coin: COIN_WAY,
  mini: MINI_WAY,
  now: NOW_WAY,
}

/** 從按下領取到最後的完整時間表 */
export type ResultPlan = {
  scene: ResultScene
  /** 接上結果的那一刻（ms） */
  goAt: number
  /** 領到看得到金額、沒領到跳提示（ms） */
  readAt: number
  /** 領到全部站穩、沒領到可以再按（ms） */
  doneAt: number
  /** 點一下收窗（ms），沒領到就沒有 */
  closeAt?: number
  /** 全部播完（ms） */
  endAt: number
}

/** 沒領到：最後停多久讓人看提示（ms） */
const FAIL_REST_MS = 700

/** 某一種做法的完整時間表：等 → 領到就開窗再收窗，沒領到就變回按鈕 */
export const buildResultPlan = (
  way: ResultWay,
  { replyMs, amount, isClaimed }: ResultAsk,
): ResultPlan => {
  const plan = RESULT_WAYS[way]
  const goAt = plan.getGoAt(replyMs)
  const waiting = plan.wait(goAt)
  if (!isClaimed) {
    const { toastMs, readyMs, doneMs } = plan.getFailTiming(goAt)
    return {
      scene: joinResultScenes(waiting, plan.fail(goAt), goAt),
      goAt,
      readAt: goAt + toastMs,
      doneAt: goAt + readyMs,
      endAt: goAt + doneMs + FAIL_REST_MS,
    }
  }
  const { readMs, doneMs } = plan.getOpenTiming(goAt)
  const doneAt = goAt + doneMs
  const closeAt = doneAt + RESULT_TAP_LAG_MS
  const opening = plan.open({
    heardAt: goAt,
    stampFrom: getResultStampScale(amount),
  })
  return {
    scene: joinResultScenes(
      joinResultScenes(waiting, opening, goAt),
      RESULT_CLOSE,
      closeAt,
    ),
    goAt,
    readAt: goAt + readMs,
    doneAt,
    closeAt,
    endAt: closeAt + RESULT_CLOSE_MS,
  }
}
