import {
  createTrackPlayer,
  playTracks,
  type TrackKey,
  type TrackPlayer,
} from "../../../../tracks"
import {
  CLAIM_EARLY_MS,
  CLAIM_LEAVE_MS,
  CLAIM_LEAVE_Y,
  type ClaimMotion,
  type ClaimWindowPlan,
} from "./plans"
import type { TargetAndTransition } from "framer-motion"

/** PC 滑過主按鈕：浮起來一點 */
export const CLAIM_BTN_HOVER: TargetAndTransition = {
  y: -2,
  scale: 1.03,
  transition: { duration: 0.15, ease: "easeOut" },
}
/** PC 滑過關閉 */
export const CLAIM_CLOSE_HOVER: TargetAndTransition = {
  scale: 1.12,
  transition: { duration: 0.15, ease: "easeOut" },
}

/** 設計稿的窗寬（px） */
const WINDOW_WIDTH = 356
/** 減少動態：整個窗淡入、淡出多久（ms） */
const CALM_MS = 200

/** 沒寫到的軌道：不移動、原本大小 */
const STILL: TrackKey[] = [[0, 0]]
const FULL: TrackKey[] = [[0, 1]]

/** 使用者有沒有開減少動態 */
export const isClaimCalm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** 讓一樣東西照時間表動，有寫到的才建立；unit 是設計稿 1px 在畫面上是幾 px */
export const playClaimMotion = (
  play: TrackPlayer,
  selector: string,
  { opacity, digit, ...motion }: ClaimMotion,
  unit: number,
) => {
  if (opacity) play(selector, { opacity }, (value) => value)
  if (digit)
    play(`${selector} .claimAllWindow-digits`, { digit }, (value) => ({
      transform: `translateY(${value.digit * -10}%)`,
    }))
  if (!Object.values(motion).some(Boolean)) return
  const { x = STILL, y = STILL, tilt = STILL } = motion
  const { scale = FULL, scaleX = FULL, scaleY = FULL } = motion
  play(selector, { x, y, tilt, scale, scaleX, scaleY }, (value) => ({
    transform: [
      `translate(${value.x * unit}px, ${value.y * unit}px)`,
      `rotate(${value.tilt}deg)`,
      `scale(${value.scale * value.scaleX}, ${value.scale * value.scaleY})`,
    ].join(" "),
  }))
}

/** 設計稿 1px 在畫面上是幾 px */
const getUnit = (stage: HTMLElement) => stage.offsetWidth / WINDOW_WIDTH

/** 打開窗，從頭播一次；減少動態時直接淡入最後的樣子 */
export const playClaimOpen = (
  { motions, drops, levels, chars, lastAt, endAt }: ClaimWindowPlan,
  stage: HTMLElement,
  rate: number,
) => {
  const isCalm = isClaimCalm()
  const unit = getUnit(stage)
  const motion = playTracks({
    endAt,
    rate,
    // 提早按 Confirm 時跳到換成總額的那一刻
    resumeAt: isCalm ? endAt - 1 : lastAt,
    build: (track) => {
      const play = createTrackPlayer({ stage, endAt, track })
      const playAll = (name: string, list: ClaimMotion[]) =>
        list.forEach((item, index) =>
          playClaimMotion(play, `[data-${name}="${index}"]`, item, unit),
        )
      Object.entries(motions).forEach(([part, item]) =>
        playClaimMotion(play, `.claimAllWindow-${part}`, item, unit),
      )
      playAll("drop", drops)
      playAll("level", levels)
      playAll("char", chars)
    },
  })
  if (isCalm) {
    motion.resume()
    stage.animate({ opacity: [0, 1] }, CALM_MS)
  }
  return motion
}

/** 還沒加完就按 Confirm，接在打開窗的動畫後面播 */
export const playClaimEarly = (
  motions: Record<string, ClaimMotion>,
  stage: HTMLElement,
  rate: number,
) =>
  playTracks({
    endAt: CLAIM_EARLY_MS,
    rate,
    build: (track) => {
      const play = createTrackPlayer({ stage, endAt: CLAIM_EARLY_MS, track })
      Object.entries(motions).forEach(([part, item]) =>
        playClaimMotion(play, `.claimAllWindow-${part}`, item, getUnit(stage)),
      )
    },
  })

/** 窗離開畫面；減少動態時直接淡出 */
export const playClaimLeave = (stage: HTMLElement, rate: number) => {
  const isCalm = isClaimCalm()
  const endAt = isCalm ? CALM_MS : CLAIM_LEAVE_MS
  const fade: TrackKey[] = [
    [0, 1],
    [CALM_MS, 0],
  ]
  return playTracks({
    endAt,
    rate,
    build: (track) =>
      playClaimMotion(
        createTrackPlayer({ stage, endAt, track }),
        ".claimAllWindow-body",
        isCalm ? { opacity: fade } : { y: CLAIM_LEAVE_Y },
        getUnit(stage),
      ),
  })
}
