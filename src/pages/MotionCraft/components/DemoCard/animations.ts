import { EASE } from "@/constant/ease"
import type {
  MotionProps,
  TargetAndTransition,
  Transition,
} from "framer-motion"

/** 旁欄換版本：版本名與提示詞從半透明、低 4px 的位置亮回來 */
export const DEMO_SIDE_SWAP: MotionProps = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.18, ease: "easeOut" },
}

/** 版本清單的一列按下：只往內縮，不出清單的框 */
export const DEMO_VARIANT_TAP: TargetAndTransition = { scale: 0.98 }

/** 重播鈕的圖示：每重播一次逆時針轉一圈 */
export const DEMO_REPLAY_SPIN: Transition = {
  duration: 0.6,
  ease: EASE.power3Out,
}

/** 重播鈕與主要複製鈕 hover 微亮 & 微放大 */
export const DEMO_COPY_HOVER: TargetAndTransition = {
  filter: "brightness(1.12)",
  scale: 1.04,
  transition: { duration: 0.2, ease: "easeOut" },
}
