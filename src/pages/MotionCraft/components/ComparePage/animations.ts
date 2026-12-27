import type {
  MotionProps,
  TargetAndTransition,
  ValueAnimationTransition,
} from "framer-motion"

/** 鍵帽往下按 2px 再彈回來 */
const KEY_PRESS: Keyframe[] = [
  { transform: "none", easing: "ease-out" },
  { transform: "translateY(2px)", offset: 0.4, easing: "ease-out" },
  { transform: "none" },
]
/** 按一下多久（ms） */
const KEY_PRESS_MS = 260
/** 示範時隔多久按下一顆（ms） */
const KEY_DEMO_STAGGER_MS = 220

/** 按一下操作說明的鍵帽；開頁自動播完後照 order 一顆接一顆示範一輪 */
export const pressCompareKey = (cap?: HTMLElement | null, order = 0) =>
  cap?.animate(KEY_PRESS, {
    duration: KEY_PRESS_MS,
    delay: order * KEY_DEMO_STAGGER_MS,
  })

/** 點了小格 → 大手機的外框用選中框的顏色亮一下，看得出換的是左邊 */
export const COMPARE_PHONE_RING: MotionProps = {
  initial: { opacity: 0 },
  animate: { opacity: [0, 1, 1, 0] },
  transition: { duration: 0.9, times: [0, 0.15, 0.4, 1], ease: "easeOut" },
}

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
