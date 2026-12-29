import {
  createTrackPlayer,
  playTracks,
  type TrackKey,
} from "../../../../tracks"
import {
  isClaimCalm,
  playClaimMotion,
} from "../../../ClaimBankDemo/components/ClaimAllWindow/animations"
import type { ClaimMotion } from "../../../ClaimBankDemo/components/ClaimAllWindow/plans"
import { ENTRY_END_MS, ENTRY_LEAVE, ENTRY_OPEN, type EntryWay } from "./plans"
import type { TargetAndTransition } from "framer-motion"

/** VIEW EVENT 按下去縮一點，放開後接著播離開 */
export const ENTRY_BTN_TAP: TargetAndTransition = { scale: 0.94 }

/** 設計稿的窗寬（px） */
const WINDOW_WIDTH = 356
/** 減少動態：整個窗淡入、淡出多久（ms） */
const CALM_MS = 200

/** 一組時間表從頭播一次 */
const playMotions = (
  motions: Record<string, ClaimMotion>,
  stage: HTMLElement,
  endAt: number,
  rate: number,
) =>
  playTracks({
    endAt,
    rate,
    build: (track) => {
      const play = createTrackPlayer({ stage, endAt, track })
      const unit = stage.offsetWidth / WINDOW_WIDTH
      Object.entries(motions).forEach(([part, motion]) =>
        playClaimMotion(play, `.entryWindow-${part}`, motion, unit),
      )
    },
  })

/** 整個窗淡入或淡出 */
const fadeBody = (from: number, to: number): Record<string, ClaimMotion> => {
  const opacity: TrackKey[] = [
    [0, from],
    [CALM_MS, to],
  ]
  return { body: { opacity } }
}

/** 打開窗；減少動態時直接淡入最後的樣子 */
export const playEntryOpen = (stage: HTMLElement, rate: number) =>
  isClaimCalm()
    ? playMotions(fadeBody(0, 1), stage, CALM_MS, rate)
    : playMotions(ENTRY_OPEN, stage, ENTRY_END_MS, rate)

/** 窗離開；減少動態時直接淡出 */
export const playEntryLeave = (
  way: EntryWay,
  stage: HTMLElement,
  rate: number,
) => {
  if (isClaimCalm()) return playMotions(fadeBody(1, 0), stage, CALM_MS, rate)
  const { motions, endAt } = ENTRY_LEAVE[way]
  return playMotions(motions, stage, endAt, rate)
}
