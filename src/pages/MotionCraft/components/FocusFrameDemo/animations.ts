import type { Transition } from "framer-motion"

/** 取景框換目標：會被連點打斷，用彈簧；四個角一起到 */
export const FOCUS_FRAME_MOVE: Transition = {
  type: "spring",
  duration: 0.4,
  bounce: 0,
}
