import { readTrack, TRACK_EASE, type TrackKey } from "../../../tracks"
import type { PickAsk } from "../constants"
import type { PickCardMotion, PickPlan } from "./types"
import { mapValues, range } from "lodash"

/** 結果出現後，過多久全部播完（ms） */
const TAIL_MS = 1900
/** 沒領到：窗關掉後，提示留多久（ms） */
const TOAST_MS = 800
/** 減少動態時，字淡入淡出要多久（ms） */
const CALM_FADE_MS = 150
/** 關窗要多久（ms） */
export const PICK_CLOSE_MS = 200
/** 選好之後，沒選的那張暗多少 */
export const PICK_OTHER_SHADE = 0.2
/** 牌轉到幾度，牌面才讀得出來；剛過側面時只有一條線 */
const READ_ANGLE = 135

/** 不動的一張牌 */
const STILL_MOTION: PickCardMotion = {
  x: [[0, 0]],
  y: [[0, 0]],
  scale: [[0, 1]],
  tilt: [[0, 0]],
  angle: [[0, 0]],
  lift: [[0, 0]],
  shade: [[0, 0]],
}

/** 自己選的那張，沒寫到的就是不動 */
export const createMinePick = (
  motion: Partial<PickCardMotion>,
): PickCardMotion => ({ ...STILL_MOTION, ...motion })

/** 沒選的那張，沒寫到的就是不動 */
export const createOtherPick = (
  motion: Partial<PickCardMotion>,
): PickCardMotion => ({
  ...STILL_MOTION,
  shade: [[0, PICK_OTHER_SHADE]],
  ...motion,
})

/** 結果出現（或開始關窗）之後，多久全部播完 */
export const getPickEndAt = (resultAt: number, { result }: PickAsk) =>
  resultAt + (result === "failed" ? PICK_CLOSE_MS + TOAST_MS : TAIL_MS)

/** 兩張牌面都讀得出來、知道輸贏的時刻（ms），有一張沒翻開就沒有 */
export const findPickSeenAt = ({
  mine,
  other,
}: Pick<PickPlan, "mine" | "other">) => {
  const angles = [mine.angle, other.angle]
  const reads = angles.map(readTrack)
  const doneAt = Math.max(...angles.map((keys) => keys[keys.length - 1][0]))
  return range(Math.ceil(doneAt) + 1).find((ms) =>
    reads.every((read) => Math.abs(read(ms)) >= READ_ANGLE),
  )
}

/** 走到某一刻的值，接著用一段時間走到新的值 */
export const settleTrack = (
  keys: TrackKey[],
  value: number,
  ms: number,
  ease = TRACK_EASE.out,
): TrackKey[] => [...keys, [keys[keys.length - 1][0] + ms, value, ease]]

/** 系統設定減少動態時：牌不搖不轉，一開始就寫正在開牌，翻過去的那一刻直接換成牌面 */
export const calmPickPlan = (
  plan: PickPlan,
  { replyMs }: PickAsk,
): PickPlan => {
  /** 一張牌只留明暗，翻面改成瞬間換 */
  const calm = (motion: PickCardMotion): PickCardMotion => {
    const read = readTrack(motion.angle)
    const [doneAt, angle] = motion.angle[motion.angle.length - 1]
    const turnAt = range(Math.ceil(doneAt) + 1).find(
      (ms) => Math.abs(read(ms)) >= 90,
    )
    return {
      ...STILL_MOTION,
      shade: motion.shade,
      angle: turnAt
        ? [
            [0, 0],
            [turnAt, angle, TRACK_EASE.step],
          ]
        : [[0, 0]],
    }
  }
  return {
    ...plan,
    ...mapValues({ mine: plan.mine, other: plan.other }, calm),
    zoom: [[0, 1]],
    shake: [[0, 0]],
    late: [
      [0, 0],
      [CALM_FADE_MS, 1],
      [Math.max(replyMs, CALM_FADE_MS), 1],
      [Math.max(replyMs, CALM_FADE_MS) + CALM_FADE_MS, 0],
    ],
    confirmScale: [[0, 1]],
    finish: "calm",
  }
}
