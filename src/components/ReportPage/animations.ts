import { EASE } from "@/constant/ease"
import type { MotionProps, Transition, Variants } from "framer-motion"

/** 導覽與簡繁切換的選中底滑到新的一項 */
export const REPORT_NAV_MOVE: Transition = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
}

/** 頁首與每個小節：快捲進畫面時往上移到位，只播一次 */
export const REPORT_SECTION_ENTER: MotionProps = {
  initial: { y: 20 },
  whileInView: { y: 0 },
  viewport: { once: true, margin: "0px 0px 20% 0px" },
  transition: { duration: 0.6, ease: EASE.power3Out },
}

/** 出處浮層：從標籤那一角長出來，退場更快 */
export const REPORT_POP: MotionProps = {
  initial: { opacity: 0, scale: 0.95 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.2,
      ease: EASE.power3Out,
      opacity: { duration: 0.12, ease: "linear" },
    },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    transition: { duration: 0.1, ease: "easeIn" },
  },
}

/** 圖框裡的資料表：原地展開或收起，下面的跟著讓位 */
export const REPORT_FOLD: MotionProps = {
  initial: { height: 0 },
  animate: {
    height: "auto",
    transition: { duration: 0.36, ease: EASE.power3Out },
  },
  exit: {
    height: 0,
    transition: { duration: 0.3, ease: EASE.power3Out },
  },
}

/** 浮在角落的返回鈕：從下面浮上來 */
export const REPORT_BACK_ENTER: MotionProps = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE.power3Out },
  },
  exit: { opacity: 0, y: 8, transition: { duration: 0.14, ease: "easeIn" } },
}

/** 一張圖：捲進畫面才開始，只播一次；裡面的柱、線、字照下面幾組各自接上 */
export const REPORT_CHART_VIEW: MotionProps = {
  initial: "hidden",
  whileInView: "show",
  viewport: { once: true, margin: "0px 0px -8% 0px" },
}

/** 圖裡每一項依序晚一點起跑的間隔 */
const CHART_STAGGER = 0.04
/** 柱與條長出來的時長 */
const CHART_GROW_DURATION = 0.7
/** 熱力表每一格依序晚一點起跑的間隔 */
const HEAT_STAGGER = 0.012
/** 數字與標註等柱子長到一半才淡入 */
const CHART_LABEL_DELAY = 0.35

/** 直條：從基線往上（負值往下）長出來，傳第幾根 */
export const REPORT_BAR_GROW: Variants = {
  hidden: { scaleY: 0 },
  show: (index: number) => ({
    scaleY: 1,
    transition: {
      duration: CHART_GROW_DURATION,
      ease: EASE.power3Out,
      delay: index * CHART_STAGGER,
    },
  }),
}

/** 橫條：從零點往外長出來，傳第幾列 */
export const REPORT_HBAR_GROW: Variants = {
  hidden: { scaleX: 0 },
  show: (index: number) => ({
    scaleX: 1,
    transition: {
      duration: CHART_GROW_DURATION,
      ease: EASE.power3Out,
      delay: index * CHART_STAGGER,
    },
  }),
}

/** 佔比條：整列從左往右揭開，各段不動，傳第幾列 */
export const REPORT_SEG_REVEAL: Variants = {
  hidden: { clipPath: "inset(0 100% 0 0)" },
  show: (index: number) => ({
    clipPath: "inset(0 0% 0 0)",
    transition: {
      duration: 0.8,
      ease: EASE.power3Out,
      delay: index * 0.08,
    },
  }),
}

/** 折線：從左到右畫出來，傳第幾條 */
export const REPORT_LINE_DRAW: Variants = {
  hidden: { pathLength: 0 },
  show: (index: number) => ({
    pathLength: 1,
    transition: {
      duration: 0.9,
      ease: EASE.power2Out,
      delay: index * 0.12,
    },
  }),
}

/** 熱力表的格子：從左上往右下依序淡入，傳第幾列加第幾欄 */
export const REPORT_HEAT_CELL: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  show: (index: number) => ({
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.25,
      ease: EASE.power3Out,
      delay: index * HEAT_STAGGER,
      opacity: { duration: 0.12, ease: "linear", delay: index * HEAT_STAGGER },
    },
  }),
}

/** 圖上的數字、圓點、標註：等圖形長出一半才淡入，傳第幾個 */
export const REPORT_CHART_LABEL: Variants = {
  hidden: { opacity: 0 },
  show: (index: number) => ({
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: "linear",
      delay: CHART_LABEL_DELAY + index * CHART_STAGGER,
    },
  }),
}
