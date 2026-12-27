import type { ValueAnimationTransition } from "framer-motion"

/** 沒拖到底放手：把手帶著放手的速度彈回起點 */
export const SLIDE_CONFIRM_BACK: ValueAnimationTransition<number> = {
  type: "spring",
  duration: 0.4,
  bounce: 0,
}

/** 拖到底放手：把手滑完剩下的一小段 */
export const SLIDE_CONFIRM_LAND: ValueAnimationTransition<number> = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
}

/** 完成後復位：比彈回慢，看得出是自己收回去的 */
export const SLIDE_CONFIRM_REWIND: ValueAnimationTransition<number> = {
  duration: 0.6,
  ease: "easeInOut",
}
