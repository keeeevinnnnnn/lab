import { EASE } from "@/constant/ease"
import type { MotionProps } from "framer-motion"

/** 彈窗殼默認 scale 進場落定後內容才開始(s) */
const SHELL_SETTLE = 0.4

/** 標題：殼落定後蓋章彈入 */
export const RESULT_TITLE_ENTER: MotionProps = {
  initial: { opacity: 0, scale: 1.15 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: EASE.backOut,
      delay: SHELL_SETTLE,
      opacity: { duration: 0.12, ease: "linear", delay: SHELL_SETTLE },
    },
  },
}

/** 副標：接著標題淡入上浮 */
export const RESULT_SUBTITLE_ENTER: MotionProps = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: EASE.power3Out,
      delay: SHELL_SETTLE + 0.15,
      opacity: { duration: 0.2, ease: "linear", delay: SHELL_SETTLE + 0.15 },
    },
  },
}

/** 獎品起跑時刻 */
const PRIZE_START = SHELL_SETTLE + 0.25

/** 獎品：從小彈大落定，主角 */
export const RESULT_PRIZE_ENTER: MotionProps = {
  initial: { opacity: 0, scale: 0.6 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: EASE.backOut,
      delay: PRIZE_START,
      opacity: { duration: 0.15, ease: "linear", delay: PRIZE_START },
    },
  },
}

/** 獎勵值：跟著獎品晚一拍落定，位移小、拖尾長 */
export const RESULT_AMOUNT_ENTER: MotionProps = {
  initial: { opacity: 0, y: 14 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: EASE.power3Out,
      delay: PRIZE_START + 0.3,
      opacity: { duration: 0.3, ease: "linear", delay: PRIZE_START + 0.3 },
    },
  },
}

/** Claim：獎勵值到位後彈出 */
export const RESULT_CLAIM_ENTER: MotionProps = {
  initial: { opacity: 0, y: 10, scale: 0.6 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: EASE.backOut,
      delay: PRIZE_START + 0.5,
    },
  },
}
