import { TRACK_EASE, type TrackKey } from "../../../tracks"
import type {
  YesterdayFrame,
  YesterdayMotion,
  YesterdayPlan,
  YesterdayPose,
  YesterdayScript,
} from "./types"
import { uniq } from "lodash"

const { out, inOut } = TRACK_EASE

/** 停好、沒有在動的樣子 */
export const YESTERDAY_REST: YesterdayPose = {
  opacity: 1,
  x: 0,
  y: 0,
  scale: 1,
  scaleX: 1,
  scaleY: 1,
  tilt: 0,
  turnX: 0,
  turnY: 0,
}

/** 提示浮上來多久（ms），從下面多遠浮上來（px） */
const TOAST = { ms: 180, y: 10 }
/** 窗關掉多久（ms） */
export const YESTERDAY_CLOSE_MS = 200

/** 一刻一刻的樣子裡，寫到了哪些屬性 */
export const getYesterdayNames = (frames: YesterdayFrame[] = []) =>
  uniq(
    frames.flatMap(([, pose]) => Object.keys(pose) as (keyof YesterdayPose)[]),
  )

/** 一刻一刻的樣子 → 某一個屬性的軌道，沒寫到的那一刻維持上一刻的值 */
export const toYesterdayTrack = (
  frames: YesterdayFrame[],
  name: keyof YesterdayPose,
  first: number,
): TrackKey[] => {
  let value = first
  return frames.map(([ms, pose, ease]) => {
    const last = value
    value = pose[name] ?? last
    return value === last ? [ms, value] : [ms, value, ease]
  })
}

/** 一刻一刻的樣子 → 每一個屬性各一條軌道 */
export const toYesterdayMotion = (frames: YesterdayFrame[]): YesterdayMotion =>
  Object.fromEntries(
    getYesterdayNames(frames).map((name) => [
      name,
      toYesterdayTrack(frames, name, YESTERDAY_REST[name]),
    ]),
  )

/** 彈窗關掉，一刻一刻的樣子：正式專案每個窗都一樣 */
export const getYesterdayClosing = (at: number) =>
  ({
    mask: [
      [at, { opacity: 1 }],
      [at + YESTERDAY_CLOSE_MS, { opacity: 0 }, inOut],
    ],
    dialog: [
      [at, { opacity: 1, scale: 1 }],
      [at + YESTERDAY_CLOSE_MS, { opacity: 0, scale: 0.5 }, inOut],
    ],
  }) satisfies YesterdayScript

/** 彈窗關掉 */
export const closeYesterdayDialog = (at: number): YesterdayPlan["motions"] => {
  const { mask, dialog } = getYesterdayClosing(at)
  return { mask: toYesterdayMotion(mask), dialog: toYesterdayMotion(dialog) }
}

/** 沒領到的提示浮上來 */
export const showYesterdayToast = (at: number) =>
  toYesterdayMotion([
    [at, { opacity: 0, y: TOAST.y }],
    [at + TOAST.ms, { opacity: 1, y: 0 }, out],
  ])
