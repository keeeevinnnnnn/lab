import { EASE } from "@/constant/ease"
import type { MotionProps } from "framer-motion"

/** 膠囊裡的內容：換成另一筆任務或狀態變了，舊的往上淡出，新的從下面接上來 */
export const TASK_ISLAND_SWAP: MotionProps = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.22, ease: "easeOut" },
}

/** 展開的清單：從膠囊下緣長出來，收起時比展開快 */
export const TASK_ISLAND_PANEL: MotionProps = {
  initial: { opacity: 0, y: -8, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.97,
    transition: { duration: 0.15, ease: "easeIn" },
  },
  transition: { duration: 0.25, ease: EASE.power3Out },
}
