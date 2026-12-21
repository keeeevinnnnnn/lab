import { COMPARE_ROWS } from "./constants"
import { EASE } from "@/constant/ease"
import type { Variants } from "framer-motion"

/** 普通欄第一個記號出現的時刻 */
const BASIC_DELAY = 0.25

/** 普通欄記號逐列的間隔 */
const BASIC_STAGGER = 0.05

/** 重點欄標題彈出的時刻：普通欄給完後停一拍 */
const PLUS_HEAD_DELAY = 0.8

/** 重點欄的底開始往下長的時刻 */
const CARD_DELAY = 1.1

/** 重點欄的底往下長的時長，等速，每列間隔相同 */
const CARD_DURATION = 0.6

/** 整欄是標題加各列、每格等高；底一開始只蓋住標題那一格 */
const CARD_START_Y = `-${(COMPARE_ROWS.length / (COMPARE_ROWS.length + 1)) * 100}%`

/** 比較表編排父層：只負責把 hidden / show 傳下去 */
export const COMPARE_TABLE_VARIANTS: Variants = { hidden: {}, show: {} }

/** 項目名稱與普通欄標題：全部一起淡入 */
export const COMPARE_LABEL_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.3, ease: "linear" } },
}

/** 普通欄的記號：由上到下快速帶過，從下方浮上來；custom 傳列序 */
export const COMPARE_BASIC_MARK_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 6 },
  show: (index: number) => {
    const delay = BASIC_DELAY + index * BASIC_STAGGER
    return {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: EASE.power3Out,
        delay,
        opacity: { duration: 0.15, ease: "linear", delay },
      },
    }
  },
}

/** 重點欄標題：先縮一下再彈到位 */
export const COMPARE_PLUS_HEAD_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  show: {
    opacity: 1,
    scale: [0.9, 1.12, 1],
    transition: {
      duration: 0.35,
      times: [0, 0.55, 1],
      ease: "easeOut",
      delay: PLUS_HEAD_DELAY,
      opacity: { duration: 0.12, ease: "linear", delay: PLUS_HEAD_DELAY },
    },
  },
}

/** 重點欄的底：先在標題那一格亮起，再等速往下長到底 */
export const COMPARE_CARD_VARIANTS: Variants = {
  hidden: { opacity: 0, y: CARD_START_Y },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: CARD_DURATION,
      ease: "linear",
      delay: CARD_DELAY,
      opacity: { duration: 0.15, ease: "linear", delay: CARD_DELAY - 0.15 },
    },
  },
}

/** 重點欄的勾：底的下緣經過這一列時從下方浮上來；custom 傳列序 */
export const COMPARE_CHECK_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: (index: number) => {
    const delay =
      CARD_DELAY + CARD_DURATION * ((index + 0.5) / COMPARE_ROWS.length)
    return {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        ease: EASE.power3Out,
        delay,
        opacity: { duration: 0.15, ease: "linear", delay },
      },
    }
  },
}
