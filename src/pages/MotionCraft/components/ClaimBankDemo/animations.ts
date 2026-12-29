import { createTrackPlayer, playTracks } from "../../tracks"
import { playClaimMotion } from "./components/ClaimAllWindow/animations"
import { CLAIM_PAGE_ROLL_STEPS } from "./constants"
import type { ClaimPagePlan } from "./plans"

/** 窗後面的活動頁照時間表播一段 */
export const playClaimPage = (
  { motions, rolls, endAt }: ClaimPagePlan,
  stage: HTMLElement,
  rate: number,
) => {
  /** 設計稿 1px 在畫面上是幾 px */
  const unit = stage.offsetWidth / 390
  return playTracks({
    endAt,
    rate,
    build: (track) => {
      const play = createTrackPlayer({ stage, endAt, track })
      Object.entries(motions).forEach(([selector, motion]) =>
        playClaimMotion(play, selector, motion, unit),
      )
      Object.entries(rolls).forEach(([selector, row]) =>
        play(selector, { row }, (value) => ({
          transform: `translateY(${(-100 * value.row) / (CLAIM_PAGE_ROLL_STEPS + 1)}%)`,
        })),
      )
    },
  })
}
