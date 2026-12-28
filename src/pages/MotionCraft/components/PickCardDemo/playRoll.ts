import { TRACK_EASE, type TrackKey, type TrackPlayer } from "../../tracks"
import { PICK_ROLL_STEPS } from "./constants"
import { range } from "lodash"

/** 數字跑一次多久（ms） */
export const PICK_ROLL_MS = 900

/** 畫面現在一格是幾 px：桌機一格 1px，手機照寬度換算 */
export const getPickUnit = (stage: HTMLElement) =>
  (stage.querySelector<HTMLElement>(".pickPhone-view")?.offsetWidth ?? 390) /
  390

/** 數字從第幾格跑一輪 */
export const getPickRollKeys = (at: number, from: number): TrackKey[] => [
  [0, from],
  ...range(1, PICK_ROLL_STEPS + 1).map((index): TrackKey => [
    at + (PICK_ROLL_MS / PICK_ROLL_STEPS) * index,
    from + index,
    TRACK_EASE.step,
  ]),
]

/** 讓一條數字停在某一格 */
export const playPickRoll = (
  play: TrackPlayer,
  selector: string,
  row: TrackKey[],
  count: number,
) =>
  play(`${selector} .pickTable-strip`, { row }, (value) => ({
    transform: `translateY(${(-100 * value.row) / count}%)`,
  }))
