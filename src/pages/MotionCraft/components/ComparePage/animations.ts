import type {
  TargetAndTransition,
  ValueAnimationTransition,
} from "framer-motion"

/** 分段切換的一項按下：只往內縮，不出框 */
export const COMPARE_SEGMENT_TAP: TargetAndTransition = { scale: 0.96 }

/** 播放鈕 hover 微微放大 */
export const COMPARE_PLAY_HOVER: TargetAndTransition = {
  scale: 1.05,
  transition: { duration: 0.2, ease: "easeOut" },
}

/** 自動播完後，拖把帶著九個畫面一起退回最看得出差別的那一刻 */
export const COMPARE_REWIND: ValueAnimationTransition<number> = {
  duration: 0.6,
  ease: "easeInOut",
}
