import { EASE } from "@/constant/ease"
import type { MotionProps, Transition } from "framer-motion"

/** 清單換排序：每一列滑到新位置 */
export const DAILY_SPEC_ROW_MOVE: Transition = {
  type: "spring",
  duration: 0.45,
  bounce: 0,
}

/** 當前這一筆換了：banner 文案與上方兩格的新數值淡入上浮 */
export const DAILY_SPEC_VALUE_SWAP: MotionProps = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.4,
    ease: EASE.power3Out,
    opacity: { duration: 0.2, ease: "linear" },
  },
}

/** 章節導覽的選中底滑到新的一項 */
export const DAILY_SPEC_NAV_MOVE: Transition = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
}
