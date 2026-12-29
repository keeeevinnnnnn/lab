import {
  cutTrack,
  defineTrackEase,
  readTrack,
  type TrackKey,
} from "../../../tracks"
import type {
  ResultFrame,
  ResultFrames,
  ResultMotion,
  ResultPart,
  ResultPose,
  ResultScene,
} from "./types"
import { mapValues, mergeWith, range } from "lodash"

/** 曲線 */
export const RESULT_CURVE = {
  /** 一動就快，慢慢停 */
  settle: defineTrackEase(0.2, 0.8, 0.2, 1),
  /** 衝過頭一點點再回來 */
  back: defineTrackEase(0.25, 1.35, 0.45, 1),
  /** 往上跳，越來越慢 */
  rise: defineTrackEase(0.15, 0.7, 0.4, 1),
  /** 往下掉，越來越快 */
  fall: defineTrackEase(0.55, 0, 0.9, 0.45),
  /** 來回 */
  sway: defineTrackEase(0.45, 0, 0.55, 1),
  /** 幾乎等速，翻面用 */
  even: defineTrackEase(0.3, 0.25, 0.7, 0.75),
  /** 兩頭往中間收 */
  gather: defineTrackEase(0.5, 0, 0.8, 0.7),
  /** 從中間往兩頭打開 */
  open: defineTrackEase(0.22, 1, 0.36, 1),
}

/** 一刻一刻的樣子 → 每一個屬性各一條軌道，那一刻沒寫到的屬性不受影響 */
const toResultMotion = (frames: ResultFrame[]) =>
  frames.reduce<ResultMotion>((motion, [ms, pose, ease]) => {
    const names = Object.keys(pose) as (keyof ResultPose)[]
    names.forEach((name) => {
      const key: TrackKey = [ms, pose[name] ?? 0, ease]
      motion[name] = [...(motion[name] ?? []), key]
    })
    return motion
  }, {})

/** 同一樣東西的前後兩段接起來，其他的照一般合併 */
const joinLists = (before: unknown, after: unknown) =>
  Array.isArray(before) && Array.isArray(before[0]) && Array.isArray(after)
    ? [...before, ...after]
    : undefined

/** 幾份一刻一刻的樣子疊成一段時間表；同一樣東西照給的順序前後接 */
export const toResultScene = (...items: ResultFrames[]): ResultScene => {
  const merged = items.reduce<ResultFrames>(
    (all, item) => mergeWith(all, item, joinLists),
    {},
  )
  return mapValues(merged, (frames) => frames && toResultMotion(frames))
}

/** 每一條軌道各自換算 */
const mapTracks = (
  scene: ResultScene,
  change: (keys: TrackKey[]) => TrackKey[],
): ResultScene =>
  mapValues(
    scene,
    (motion) => motion && mapValues(motion, (keys) => keys && change(keys)),
  )

/** 前一段停在 at 那一刻，從當下的樣子接著走下一段；下一段的時間從 0 算起 */
export const joinResultScenes = (
  before: ResultScene,
  after: ResultScene,
  at: number,
): ResultScene =>
  mergeWith(
    mapTracks(before, (keys) => cutTrack(keys, at)),
    mapTracks(after, (keys) =>
      keys.map(([ms, value, ease]) => [at + ms, value, ease]),
    ),
    joinLists,
  )

/** 停在某一刻的樣子，下一段從這裡接著走 */
export const holdResultScene = (scene: ResultScene, ms: number): ResultScene =>
  mapTracks(scene, (keys) => [[0, readTrack(keys)(ms)]])

/** 某一樣東西的某一條軌道，在某一刻是多少 */
export const readResultValue = (
  scene: ResultScene,
  part: ResultPart,
  name: keyof ResultPose,
  ms: number,
) => readTrack(scene[part]?.[name] ?? [[0, 0]])(ms)

/** 從 from 開始一輪接一輪，直到 until；每一輪給開始的時刻與第幾輪 */
export const repeatResultRound = (
  from: number,
  everyMs: number,
  until: number,
  build: (at: number, round: number) => ResultFrame[],
): ResultFrame[] =>
  range(Math.ceil(Math.max(until - from, 0) / everyMs)).flatMap((round) =>
    build(from + everyMs * round, round),
  )
