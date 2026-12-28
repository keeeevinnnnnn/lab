import { TRACK_EASE, type TrackKey } from "../../tracks"
import type { ClaimAllAsk } from "../ClaimAllDemo/constants"
import { getLevelBeats } from "../ClaimAllDemo/detail/plans/beats"
import { slideBelt } from "../ClaimAllDemo/detail/plans/belt"
import { closeLift, LIFT_LAGS } from "../ClaimAllDemo/detail/plans/lift"
import {
  CLAIM_ALL_EASE,
  defineClaimAllWay,
  showClaimAll,
} from "../ClaimAllDemo/detail/plans/shared"
import {
  failStack,
  raiseStack,
  STACK_LAGS,
  waitStack,
} from "../ClaimAllDemo/detail/plans/stack"
import { STACK_WON_MS } from "../ClaimAllDemo/detail/plans/won"
import type { ClaimAllPlan } from "../ClaimAllDemo/plans/types"
import type { LevelWay } from "./constants"
import { sum } from "lodash"

const { step } = TRACK_EASE

/** 最多加三次的那一種，一共幾拍 */
const REST_BEATS = 3
/** YOU HAVE WON! 播完後多久當作按下 CONFIRM（ms） */
const CONFIRM_LAG_MS = 460

/** 標籤輪到時從多大蓋下來、多久（ms）、還沒輪到時多淡 */
export const LEVEL_STAMP = { from: 1.45, ms: 160, dim: 0.32 }

/** 一拍加幾關：最多加三次的那一種，第三拍把剩下的一次加完；其他的一拍一關 */
export const groupLevels = <Item>(way: LevelWay, items: Item[]): Item[][] =>
  way === "rest" && items.length > REST_BEATS
    ? [
        ...items.slice(0, REST_BEATS - 1).map((item) => [item]),
        items.slice(REST_BEATS - 1),
      ]
    : items.map((item) => [item])

/** 窗裡的等級標籤：哪一種 & 整排怎麼出現與離開 & 每一拍在哪一刻 & 走到第幾拍 */
type LevelMarks = {
  way: LevelWay
  frame: Record<"x" | "opacity", TrackKey[]>
  beats: number[]
  /** 慢慢走過去，傳送帶用 */
  slide: TrackKey[]
  /** 瞬間換，一塊牌用 */
  turn: TrackKey[]
  /** 每換一拍蓋一下 */
  stamp: TrackKey[]
}

/** 按下領取全部之後的完整時間表 & 等級標籤怎麼動，只有 1 關就沒有標籤 */
export type LevelPlan = ClaimAllPlan & {
  marks?: LevelMarks
  /** 領到的時刻 */
  goAt: number
  /** YOU HAVE WON! 播完的時刻 */
  wonAt: number
}

/** 等級標籤從領到的那一刻起怎麼動 */
const buildMarks = (
  at: number,
  beats: number[],
  leave: Record<"x" | "opacity", TrackKey[]>,
): Omit<LevelMarks, "way"> => {
  /** 第 index 拍到下一拍隔多久 */
  const getGap = (index: number) =>
    (beats[index + 1] ?? Infinity) - beats[index]
  return {
    frame: {
      x: leave.x,
      opacity: [...showClaimAll(at), ...leave.opacity],
    },
    beats: beats.map((ms) => at + ms),
    slide: slideBelt(beats.map((ms) => at + ms)),
    turn: beats.map((ms, index): TrackKey => [at + ms, index, step]),
    stamp: beats.flatMap((ms, index): TrackKey[] => {
      if (!index) return [[at, 1]]
      const gap = getGap(index)
      const isFast = gap < LEVEL_STAMP.ms
      return [
        [at + ms, isFast ? 1.1 : LEVEL_STAMP.from, step],
        [
          at + ms + Math.min(LEVEL_STAMP.ms, gap * 0.9),
          1,
          CLAIM_ALL_EASE.quick,
        ],
      ]
    }),
  }
}

/** 某一種標籤做法的完整時間表：等 → 開窗一關一關加 → 按 CONFIRM 關窗入帳 */
export const buildLevelPlan = (way: LevelWay, ask: ClaimAllAsk): LevelPlan => {
  const groups = groupLevels(way, ask.shares)
  const beats = getLevelBeats(groups.length)
  const lastMs = beats[beats.length - 1]
  const wonMs = lastMs + STACK_WON_MS
  const closeLag = wonMs + CONFIRM_LAG_MS
  /** 領到的那一刻起，每一拍金額加到多少 */
  const raise = (at: number) =>
    raiseStack(
      at,
      beats.map((ms, index) => ({
        ms: at + ms,
        value: sum(groups.slice(0, index + 1).flat()),
      })),
    )
  const plan = defineClaimAllWay({
    wait: waitStack,
    open: (at) => raise(at).scene,
    close: closeLift,
    fail: failStack,
    lags: { ...STACK_LAGS, ...LIFT_LAGS, read: lastMs },
    closeLag,
  })(ask)
  const goAt = plan.closeAt - closeLag
  return {
    ...plan,
    marks:
      beats.length > 1
        ? { way, ...buildMarks(goAt, beats, raise(goAt).leave) }
        : undefined,
    goAt,
    wonAt: goAt + wonMs,
  }
}
