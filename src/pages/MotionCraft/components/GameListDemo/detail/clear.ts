import { readTrack, type TrackKey } from "../../../tracks"
import type { GameItemMotion, GameMotion, GamePlan } from "../plans/types"
import { omit, range } from "lodash"

/** 每隔幾毫秒看一次 */
const STEP_MS = 4
/** 要整格都看清楚，除了比例還有哪幾塊要到位 */
const OTHER_PARTS = ["badge", "pill", "window", "cover"] as const

/** 離 0 多近算到位 */
const near = (limit: number) => (value: number) => Math.abs(value) <= limit

/** 走到哪裡算到位：看得到、位置差不到 3px、不會太小、幾乎正對著 */
const CHECKS: {
  key: keyof GameItemMotion
  isThere: (value: number) => boolean
}[] = [
  { key: "opacity", isThere: (value) => value >= 0.95 },
  { key: "x", isThere: near(3) },
  { key: "y", isThere: near(3) },
  { key: "scale", isThere: (value) => value >= 0.94 },
  { key: "turn", isThere: near(15) },
]
/** 數字停在自己那一列算到位 */
const isRowThere = near(0.05)

/**
 * 露得出來的每一格都看得清楚的時刻：
 * rateAt → 比例讀得到；徽章在牌背正中間等著也算
 * clearAt → 比例、封面、金額全部到位；沒有遊戲就是那張圖到位
 * 第一次到位就算，之後再點一下、脹一下都不算
 */
export const readGameClear = (
  { cells, empty, startAt }: GamePlan,
  gameCount: number,
) => {
  /** 一條軌道第一次到位的時刻，從換上的那一刻開始找 */
  const findAt = (
    keys: TrackKey[] | undefined,
    isThere: (value: number) => boolean,
  ) => {
    if (!keys?.length) return startAt
    const read = readTrack(keys)
    const [to] = keys[keys.length - 1]
    return range(startAt, to, STEP_MS).find((ms) => isThere(read(ms))) ?? to
  }
  const getItemAt = (item: GameItemMotion = {}) =>
    CHECKS.map(({ key, isThere }) => findAt(item[key], isThere))
  const getRateAt = ({ card, side, badge, rate }: GameMotion) => [
    ...[card, side, omit(badge, "x", "y")].flatMap(getItemAt),
    findAt(rate, isRowThere),
  ]
  const getOtherAt = (motion: GameMotion) => [
    ...OTHER_PARTS.flatMap((part) => getItemAt(motion[part])),
    findAt(motion.amount, isRowThere),
  ]
  /** 每一格都到了才算 */
  const getLastAt = (read: (motion: GameMotion) => number[]) =>
    Math.round(
      Math.max(
        ...(empty
          ? getItemAt(empty)
          : cells.slice(0, gameCount).flatMap(({ next }) => read(next))),
      ),
    )
  const rateAt = getLastAt(getRateAt)
  return { rateAt, clearAt: Math.max(rateAt, getLastAt(getOtherAt)) }
}
