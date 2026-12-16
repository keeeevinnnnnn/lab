import type { DOMKeyframesDefinition, MotionProps } from "framer-motion"

/** 看板進場：浮出水面，看板家族第一個落定 */
export const BOARD_ENTER: MotionProps = {
  initial: { opacity: 0, y: 48, scale: 0.96 },
  whileInView: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      opacity: { duration: 0.3, ease: "linear" },
    },
  },
  viewport: { once: true, amount: 0.3 },
}

/** 看板裡的簽到進程起跑：殼浮起大半才開始逐格點亮，第二拍交給數據 */
export const BOARD_CHECKIN_START = 0.45

/** 數字入帳 punch */
export const BOARD_PUNCH_KEYFRAMES: DOMKeyframesDefinition = {
  scale: [1, 1.18, 1],
}
