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
import {
  buildEntryLeave,
  ENTRY_END_MS,
  ENTRY_IDLE,
  ENTRY_IDLE_MS,
  ENTRY_LEAVE_MS,
  ENTRY_OPEN,
  type EntryPose,
  type EntryWay,
} from "./plans"
import type { TargetAndTransition } from "framer-motion"

/** VIEW EVENT 按下去縮一點，放開後接著播離開 */
export const ENTRY_BTN_TAP: TargetAndTransition = { scale: 0.94 }

/** 設計稿的窗寬（px） */
const WINDOW_WIDTH = 356
/** 減少動態：整個窗淡入、淡出多久（ms） */
const CALM_MS = 200

/** 設計稿 1px 在畫面上是幾 px */
const getUnit = (stage: HTMLElement) => stage.offsetWidth / WINDOW_WIDTH

/** 一組時間表從頭播一次；loops 是播完之後一直循環的 */
const playMotions = (
  motions: Record<string, ClaimMotion>,
  stage: HTMLElement,
  endAt: number,
  rate: number,
  loops: Record<string, Keyframe[]> = {},
) =>
  playTracks({
    endAt,
    rate,
    build: (track) => {
      const play = createTrackPlayer({ stage, endAt, track })
      const unit = getUnit(stage)
      Object.entries(motions).forEach(([part, motion]) =>
        playClaimMotion(play, `.entryWindow-${part}`, motion, unit),
      )
      Object.entries(loops).forEach(([part, keyframes]) =>
        stage.querySelectorAll(`.entryWindow-${part}`).forEach((element) =>
          track(
            element.animate(keyframes, {
              delay: endAt,
              duration: ENTRY_IDLE_MS,
              iterations: Infinity,
            }),
          ),
        ),
      )
    },
  })

/** 窗裡一樣東西現在的樣子，位移換算回設計稿的 px */
const readPose = (stage: HTMLElement, part: string): EntryPose => {
  const element = stage.querySelector(`.entryWindow-${part}`)
  if (!element) return {}
  const { opacity, transform } = getComputedStyle(element)
  const { a, b, c, d, e, f } = new DOMMatrix(transform)
  const unit = getUnit(stage)
  const scaleX = Math.hypot(a, b)
  return {
    opacity: Number(opacity),
    x: e / unit,
    y: f / unit,
    scaleX,
    // 縮到沒有的時候寬是 0，不能拿來除
    scaleY: scaleX && (a * d - b * c) / scaleX,
    tilt: (Math.atan2(b, a) * 180) / Math.PI,
  }
}

/** 整個窗淡入或淡出 */
const fadeBody = (from: number, to: number): Record<string, ClaimMotion> => {
  const opacity: TrackKey[] = [
    [0, from],
    [CALM_MS, to],
  ]
  return { body: { opacity } }
}

/** 打開窗，播完接著循環；減少動態時直接淡入最後的樣子 */
export const playEntryOpen = (stage: HTMLElement, rate: number) =>
  isClaimCalm()
    ? playMotions(fadeBody(0, 1), stage, CALM_MS, rate)
    : playMotions(ENTRY_OPEN, stage, ENTRY_END_MS, rate, ENTRY_IDLE)

/** 窗離開，從現在的樣子接著走；減少動態時直接淡出 */
export const playEntryLeave = (
  way: EntryWay,
  stage: HTMLElement,
  rate: number,
) => {
  if (isClaimCalm()) return playMotions(fadeBody(1, 0), stage, CALM_MS, rate)
  const motions = buildEntryLeave(way, (part) => readPose(stage, part))
  return playMotions(motions, stage, ENTRY_LEAVE_MS[way], rate)
}
