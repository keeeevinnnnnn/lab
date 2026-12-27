import { EASE } from "@/constant/ease"
import type { MotionProps } from "framer-motion"

/** 成功的提示停多久才自己收掉（ms） */
export const TASK_TOAST_STAY_MS = 5000

/** 倒數細條：等速從滿縮到空，縮完就收掉提示；滑鼠移上去時停住，移開從剩下的地方接著縮 */
export const TASK_TOAST_LIFE_KEYFRAMES: Keyframe[] = [
  { transform: "scaleX(1)" },
  { transform: "scaleX(0)" },
]

/** 整則提示：從下方浮上來，收掉時往下淡出，收得比進來快 */
export const TASK_TOAST_ENTER: MotionProps = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  exit: {
    opacity: 0,
    y: 10,
    transition: { duration: 0.15, ease: "easeIn" },
  },
  transition: {
    duration: 0.4,
    ease: EASE.power3Out,
    opacity: { duration: 0.2, ease: "linear" },
  },
}

/** 提示裡的標題與說明：舊的往上淡出，新的從下面接上來 */
export const TASK_TOAST_TEXT_SWAP: MotionProps = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.22, ease: "easeOut" },
}

/** 重試鈕：結果出來後晚一拍淡入 */
export const TASK_TOAST_ACTION_ENTER: MotionProps = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, transition: { duration: 0.12 } },
  transition: { duration: 0.2, delay: 0.1 },
}
