import { EASE } from "@/constant/ease"
import type { MotionProps } from "framer-motion"

/** 曲線對照可切的曲線 */
export type EaseDemoKey = keyof typeof EASE

/** 曲線對照左欄：內建 easeOut，淡入跟位移綁同一條曲線 */
export const buildEaseBaselineEnter = (
  duration: number,
  slow: number,
): MotionProps => ({
  initial: { opacity: 0, y: 56 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: duration * slow, ease: "easeOut" },
})

/** 曲線對照右欄：位移走選中的曲線，淡入自己 0.3s 線性跑完 */
export const buildEaseRecipeEnter = (
  easeKey: EaseDemoKey,
  duration: number,
  slow: number,
): MotionProps => ({
  initial: { opacity: 0, y: 56 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: duration * slow,
    ease: EASE[easeKey],
    opacity: { duration: 0.3 * slow, ease: "linear" },
  },
})
