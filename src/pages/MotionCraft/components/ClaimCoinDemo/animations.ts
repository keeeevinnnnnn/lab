import { createTrackPlayer, TRACK_EASE } from "../../tracks"
import type { ClaimAsk } from "./detail/tracks"
import type { TargetAndTransition } from "framer-motion"

/** 領取鈕滑過微放大 */
export const CLAIM_COIN_BTN_HOVER: TargetAndTransition = {
  scale: 1.04,
  transition: { duration: 0.2, ease: "easeOut" },
}

/** 從滑過放大的樣子回到原本大小要多久（ms） */
const SETTLE_MS = 120
/** 減少動態時，淡入或淡出一次多久（ms） */
const STILL_MS = 100

/** 按下去那一刻按鈕多大 → 變形的那一顆從一樣大開始，回到原本大小 */
export const settleClaimButton = (
  stage: HTMLElement,
  track: (animation: Animation) => void,
) => {
  const button = stage.querySelector(".taskCard-btn")
  const morph = stage.querySelector(".taskCard-morph")
  if (!button || !morph) return
  const { a: size } = new DOMMatrix(getComputedStyle(button).transform)
  track(
    morph.animate(
      { scale: [String(size), "1"] },
      { duration: SETTLE_MS, easing: "ease-out" },
    ),
  )
}

/** 減少動態時全部播完的時刻（ms） */
export const getCalmClaimEnd = ({ replyMs }: ClaimAsk) => replyMs + STILL_MS * 2

/** 減少動態：等待時按鈕變淡 → 領到就先淡掉再換成已領的，沒領到就恢復 */
export const buildCalmClaim = (
  stage: HTMLElement,
  ask: ClaimAsk,
  track: (animation: Animation) => void,
) => {
  const { replyMs, isClaimed } = ask
  const swapAt = replyMs + STILL_MS
  const endAt = getCalmClaimEnd(ask)
  const play = createTrackPlayer({ stage, endAt, track })
  play(
    ".taskCard-btn",
    {
      opacity: [
        [0, 1],
        [STILL_MS, 0.5],
        [replyMs, 0.5],
        [swapAt, isClaimed ? 0 : 1, TRACK_EASE.out],
      ],
    },
    (value) => value,
  )
  if (isClaimed)
    play(
      ".taskCard-opened, .taskCard-shade",
      {
        opacity: [
          [0, 0],
          [swapAt, 0],
          [endAt, 1, TRACK_EASE.out],
        ],
      },
      (value) => value,
    )
}
