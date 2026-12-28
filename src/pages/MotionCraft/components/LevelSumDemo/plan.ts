import { TRACK_EASE, type TrackKey } from "../../tracks"
import type { ClaimAllAsk } from "../ClaimAllDemo/constants"
import { slideBelt } from "../ClaimAllDemo/detail/plans/belt"
import { closeLift, LIFT_LAGS } from "../ClaimAllDemo/detail/plans/lift"
import {
  CLAIM_ALL_EASE,
  CONFIRM,
  defineClaimAllWay,
  emptyClaimAll,
  joinClaimAllScenes,
  showClaimAll,
} from "../ClaimAllDemo/detail/plans/shared"
import {
  BEAT,
  failStack,
  raiseStack,
  STACK_DARK,
  STACK_LAGS,
  STACK_WON_MS,
  waitStack,
} from "../ClaimAllDemo/detail/plans/stack"
import { calmClaimAllPlan } from "../ClaimAllDemo/plans/common"
import type { ClaimAllPlan } from "../ClaimAllDemo/plans/types"
import type { LevelWay } from "./constants"
import { range, sum } from "lodash"

const { step } = TRACK_EASE

/** 領到後最晚多久要播完（ms），關數再多也不超過 */
export const LEVEL_LIMIT_MS = 2500
/** 幾關以內每一拍都隔一樣久 */
const EVEN_COUNT = 3
/** 關數多的時候，下一拍隔多久（ms）：越來越快，最快 fast；最後兩拍前再多停一下 */
export const LEVEL_GAP = {
  fast: 60,
  slow: 130,
  fade: 1.5,
  beforeLast: 60,
  last: 200,
}
/** 最多加三次的那一種，一共幾拍 */
const REST_BEATS = 3
/** YOU HAVE WON! 出現後多久當作按下 CONFIRM（ms） */
const CONFIRM_LAG_MS = 420
/** 減少動態時，關窗淡多久（ms） */
const CALM_FADE_MS = 200

/** 標籤輪到時從多大蓋下來、多久（ms）、還沒輪到時多淡 */
export const LEVEL_STAMP = { from: 1.45, ms: 160, dim: 0.32 }

/** count 關各在領到後多久加上去（ms） */
export const getLevelBeats = (count: number) => {
  if (count <= EVEN_COUNT)
    return range(count).map((index) =>
      index ? BEAT.first + BEAT.gap * (index - 1) : 0,
    )
  const { fast, slow, fade, beforeLast, last } = LEVEL_GAP
  /** 第二拍之後，每一拍跟前一拍隔多久 */
  const gaps = range(1, count - 1).map((index) => {
    const left = count - 2 - index
    const extra = left ? (left === 1 ? beforeLast : 0) : last
    return fast + slow * Math.exp(-index / fade) + extra
  })
  /** 太多關就整段等比縮短 */
  const room = LEVEL_LIMIT_MS - STACK_WON_MS - BEAT.first
  const ratio = Math.min(1, room / sum(gaps))
  return gaps.reduce(
    (beats, gap) => [...beats, beats[beats.length - 1] + gap * ratio],
    [0, BEAT.first],
  )
}

/** 一拍加幾關：最多加三次的那一種，第三拍把剩下的一次加完；其他的一拍一關 */
export const groupLevels = <Item>(way: LevelWay, items: Item[]): Item[][] =>
  way === "rest" && items.length > REST_BEATS
    ? [
        ...items.slice(0, REST_BEATS - 1).map((item) => [item]),
        items.slice(REST_BEATS - 1),
      ]
    : items.map((item) => [item])

/** 窗裡的等級標籤：哪一種 & 整排什麼時候在畫面上 & 每一拍在哪一刻 & 走到第幾拍 */
type LevelMarks = {
  way: LevelWay
  frame: TrackKey[]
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
  /** YOU HAVE WON! 完整出現的時刻 */
  wonAt: number
  /** 沒按 CONFIRM 就停在哪一刻等 */
  holdAt: number
}

/** 等級標籤從領到的那一刻起怎麼動 */
const buildMarks = (
  at: number,
  beats: number[],
  leave: TrackKey[],
): Omit<LevelMarks, "way"> => {
  /** 第 index 拍到下一拍隔多久 */
  const getGap = (index: number) =>
    (beats[index + 1] ?? Infinity) - beats[index]
  return {
    frame: [...showClaimAll(at), ...leave],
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

/** 減少動態：只留淡入淡出，窗與壓暗在原地淡掉 */
export const calmLevelPlan = (plan: LevelPlan): LevelPlan => {
  const { closeAt } = plan
  /** 關窗時從多亮淡掉 */
  const fadeFrom = (value: number): TrackKey[] => [
    [closeAt, value],
    [closeAt + CALM_FADE_MS, 0],
  ]
  const calm = calmClaimAllPlan(plan)
  const { parts } = joinClaimAllScenes(calm, {
    parts: {
      window: { opacity: fadeFrom(1) },
      mask: { opacity: fadeFrom(STACK_DARK) },
    },
  })
  // 窗還蓋著的時候就換成新的，淡掉後看到的已經是加好的
  const total = { row: emptyClaimAll(closeAt) }
  return { ...plan, ...calm, parts: { ...parts, total } }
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
    holdAt: plan.closeAt - CONFIRM.downMs,
  }
}
