import { EASE } from "./ease"
import type { MotionProps } from "framer-motion"

/** 外殼進場共用的位移時長 */
const SHELL_ENTER_DURATION = 0.8
/** 外殼進場共用的淡入時長 */
const SHELL_FADE_DURATION = 0.3

/** 外殼的一塊從某個方向進場，位移走長曲線、淡入自己走完 */
const buildShellEnter = (
  from: { x?: number; y?: number },
  delay: number,
): MotionProps => ({
  initial: { opacity: 0, ...from },
  animate: { opacity: 1, x: 0, y: 0 },
  transition: {
    duration: SHELL_ENTER_DURATION,
    ease: EASE.power3Out,
    delay,
    opacity: { duration: SHELL_FADE_DURATION, ease: "linear", delay },
  },
})

/** 外殼左邊那一塊（章節導覽、時間軸卡）：開頁時從左邊滑進來 */
export const SHELL_ENTER_LEFT = buildShellEnter({ x: -40 }, 0)
/** 外殼中間那一塊（規格內容、畫面卡）：開頁時晚一拍從下面浮起 */
export const SHELL_ENTER_MAIN = buildShellEnter({ y: 48 }, 0.1)
/** 外殼右邊的側邊欄：開頁時最後從右邊滑進來 */
export const SHELL_ENTER_RIGHT = buildShellEnter({ x: 56 }, 0.2)
