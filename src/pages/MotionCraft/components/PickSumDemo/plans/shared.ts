import { defineTrackEase, type TrackKey } from "../../../tracks"
import type { SumFrame, SumMotion, SumPose } from "./types"
import { uniq } from "lodash"

/** 曲線 */
export const SUM_EASE = {
  /** 越來越快，撞上去、砸下去 */
  hit: defineTrackEase(0.5, 0, 0.9, 0.5),
  /** 鏡頭平移：慢慢起步，很快到，尾巴長 */
  pan: defineTrackEase(0.6, 0, 0.25, 1),
}

/** 放到最大時，字最多多寬（寬 390 時的 px） */
export const SUM_MAX_WIDTH = 350

/** 這個寬度的字最多能放到幾倍，才不會超出畫面 */
export const fitSumScale = (
  scale: number,
  width: number,
  maxWidth = SUM_MAX_WIDTH,
) => Math.min(scale, maxWidth / width)

/** 一刻一刻的樣子 → 每一個屬性各一條軌道 */
export const toSumMotion = (frames: SumFrame[]): SumMotion => {
  const names = uniq(
    frames.flatMap(([, pose]) => Object.keys(pose) as (keyof SumPose)[]),
  )
  return Object.fromEntries(
    names.map((name) => [
      name,
      frames.flatMap(([ms, pose, ease]): TrackKey[] => {
        const value = pose[name]
        return value === undefined ? [] : [[ms, value, ease]]
      }),
    ]),
  )
}
