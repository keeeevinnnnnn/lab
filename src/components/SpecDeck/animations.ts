import { EASE } from "@/constant/ease"
import type { MotionProps, TargetAndTransition } from "framer-motion"

/** 首頁的按鈕滑過時浮起來一點 */
export const DECK_BTN_HOVER: TargetAndTransition = { y: -1 }

/** 從按鈕或頂列往下打開的小面板 */
export const DECK_POP: MotionProps = {
  initial: { opacity: 0, y: -8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: EASE.power3Out },
  },
  exit: { opacity: 0, y: -8, transition: { duration: 0.13, ease: "easeIn" } },
}

/** 找字面板後面的遮罩，面板跟著它一起淡出 */
export const DECK_SCRIM: MotionProps = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.12, ease: "linear" } },
  exit: { opacity: 0, transition: { duration: 0.11, ease: "linear" } },
}

/** 找字面板 */
export const DECK_FIND_BOX: MotionProps = {
  initial: { scale: 0.97, y: -6 },
  animate: { scale: 1, y: 0 },
  transition: { duration: 0.2, ease: EASE.power3Out },
}

/** 找到的字是什麼、在哪裡，從底部升上來 */
export const DECK_SPOT: MotionProps = {
  initial: { opacity: 0, x: "-50%", y: 40 },
  animate: {
    opacity: 1,
    x: "-50%",
    y: 0,
    transition: { duration: 0.4, ease: EASE.power3Out },
  },
  exit: { opacity: 0, x: "-50%", transition: { duration: 0.12 } },
}
