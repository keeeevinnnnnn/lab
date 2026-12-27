import { EASE } from "@/constant/ease"
import type { Variants } from "framer-motion"

/** 停留時間的指示條：從左往右等速填滿，時長就是這一張的停留時間，交給瀏覽器播才能暫停 */
export const DWELL_FILL_KEYFRAMES: Keyframe[] = [
  { transform: "scaleX(0)" },
  { transform: "scaleX(1)" },
]

/** 提示的引信線：從滿寬等速縮到沒有，時長就是提示的停留時間，播完才關提示 */
export const DWELL_FUSE_KEYFRAMES: Keyframe[] = [
  { transform: "scaleX(1)" },
  { transform: "scaleX(0)" },
]

/** 輪播換張：新的一張從右邊推入，舊的往左退出，退場比進場短 */
export const DWELL_SLIDE_VARIANTS: Variants = {
  enter: { opacity: 0, x: 40 },
  center: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.35,
      ease: EASE.power3Out,
      delay: 0.09,
      opacity: { duration: 0.15, ease: "linear", delay: 0.09 },
    },
  },
  exit: {
    opacity: 0,
    x: -24,
    transition: {
      duration: 0.2,
      ease: EASE.power3Out,
      opacity: { duration: 0.09, ease: "linear" },
    },
  },
}

/** 提示從下方升起，收起時往下沉，收起比出現短 */
export const DWELL_TOAST_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    y: "100%",
    transition: {
      duration: 0.28,
      ease: "easeIn",
      opacity: { duration: 0.2, ease: "linear" },
    },
  },
  shown: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: EASE.power3Out,
      opacity: { duration: 0.24, ease: "linear" },
    },
  },
}
