import type { Variants } from "framer-motion"

/** 整顆：按下往下沉 */
export const DETAIL_ENTRY_VARIANTS: Variants = {
  rest: { y: 0, transition: { duration: 0.2, ease: "easeOut" } },
  hover: { y: 0, transition: { duration: 0.2, ease: "easeOut" } },
  tap: { y: 2, transition: { duration: 0.1, ease: "easeOut" } },
}

/** 三顆圓點：滑過時一起落到線上，再跳回各自的高度 */
export const DETAIL_ENTRY_DOT_VARIANTS: Variants = {
  rest: (y: number) => ({
    y,
    transition: { duration: 0.18, ease: "easeOut" },
  }),
  hover: (y: number) => ({
    y: [y, 0, y],
    transition: {
      duration: 0.36,
      times: [0, 0.38, 1],
      ease: [
        [0.5, 0, 0.9, 0.6],
        [0.2, 0.7, 0.4, 1],
      ],
    },
  }),
}

/** 箭頭：滑過時往右移一點 */
export const DETAIL_ENTRY_ARROW_VARIANTS: Variants = {
  rest: { x: 0, transition: { duration: 0.18, ease: "easeOut" } },
  hover: { x: 3, transition: { duration: 0.18, ease: "easeOut" } },
}
