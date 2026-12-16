import { EASE } from "@/constant/ease"
import type {
  DOMKeyframesDefinition,
  DynamicAnimationOptions,
  MotionProps,
  Variants,
} from "framer-motion"

/** 假領取接口回結果的延遲 ms */
export const GIFT_MOCK_POST_MS = 900

/** 接口回來後的開箱時間軸（s）：蓄力縮 → 掀蓋 & 盒口光 & 火花 → 金額升起 → PAROL 跟隨 → 可關閉 */
const ANTICIPATION = 0.15
const LID_DELAY = ANTICIPATION
const AMOUNT_DELAY = 0.3
const PAROL_DELAY = 0.55

/** 揭曉完可點任意處關閉的時刻 ms */
export const GIFT_DONE_DELAY_MS = 1000

/** 禮盒進場：浮出水面 */
export const GIFT_BOX_ENTER: MotionProps = {
  initial: { opacity: 0, y: 48, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
      opacity: { duration: 0.3, ease: "linear" },
    },
  },
}

/** 接口回來：先往內縮一下再彈開，是掀蓋前的預備動作 */
export const GIFT_ANTICIPATION_KEYFRAMES: DOMKeyframesDefinition = {
  scale: [1, 0.9, 1.06, 1],
}

/** 預備動作時長與節點 */
export const GIFT_ANTICIPATION_TRANSITION: DynamicAnimationOptions = {
  duration: 0.45,
  times: [0, 0.33, 0.7, 1],
  ease: ["easeInOut", EASE.power3Out, "easeOut"],
}

/** 盒蓋：往右上掀飛邊轉邊淡 */
export const GIFT_LID_VARIANTS: Variants = {
  closed: { x: 0, y: 0, rotate: 0, opacity: 1 },
  open: {
    x: 36,
    y: -110,
    rotate: -34,
    opacity: 0,
    transition: {
      delay: LID_DELAY,
      duration: 0.6,
      ease: EASE.power3Out,
      opacity: { delay: LID_DELAY + 0.3, duration: 0.3, ease: "linear" },
    },
  },
}

/** 盒口光暈：掀蓋瞬間亮起放大、一次性淡掉 */
export const GIFT_GLOW_VARIANTS: Variants = {
  closed: { opacity: 0, scale: 0.5 },
  open: {
    opacity: [0, 1, 0],
    scale: [0.5, 1.2, 1.6],
    transition: {
      delay: LID_DELAY,
      duration: 0.7,
      ease: EASE.power3Out,
      opacity: { delay: LID_DELAY, duration: 0.7, times: [0, 0.3, 1] },
    },
  },
}

/** 火花顆數 */
const SPARK_COUNT = 8

/** 火花飛散半徑 px */
const SPARK_RADIUS = 70

/** 火花：從盒口往上半圓散開、亮一下就滅，custom 是顆序 */
export const GIFT_SPARK_VARIANTS: Variants = {
  closed: { x: 0, y: 0, scale: 0.3, opacity: 0 },
  open: (index: number) => {
    const angle = -Math.PI * (0.1 + (0.8 * index) / (SPARK_COUNT - 1))
    const radius = SPARK_RADIUS * (index % 2 ? 1 : 0.75)
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius - 10,
      scale: [0.3, 1, 0.4],
      opacity: [0, 1, 0],
      transition: {
        delay: LID_DELAY + index * 0.02,
        duration: 0.6,
        ease: EASE.power3Out,
        scale: {
          delay: LID_DELAY + index * 0.02,
          duration: 0.6,
          times: [0, 0.3, 1],
        },
        opacity: {
          delay: LID_DELAY + index * 0.02,
          duration: 0.6,
          times: [0, 0.2, 1],
          ease: "linear",
        },
      },
    }
  },
}

/** 火花顆序 */
export const GIFT_SPARK_INDEXES = Array.from(
  { length: SPARK_COUNT },
  (_, i) => i,
)

/** 金額：從盒口升起、backOut 脹過頭再落定 */
export const GIFT_AMOUNT_VARIANTS: Variants = {
  closed: { opacity: 0, y: 10, scale: 0.5 },
  open: {
    opacity: 1,
    y: -78,
    scale: 1,
    transition: {
      delay: AMOUNT_DELAY,
      duration: 0.6,
      ease: EASE.backOut,
      opacity: { delay: AMOUNT_DELAY, duration: 0.2, ease: "linear" },
    },
  },
}

/** PAROL：跟著金額晚一拍從盒口升起，停在金額正下方、盒口之上 */
export const GIFT_PAROL_VARIANTS: Variants = {
  closed: { opacity: 0, y: 0 },
  open: {
    opacity: 1,
    y: -70,
    transition: {
      delay: PAROL_DELAY,
      duration: 0.5,
      ease: EASE.power3Out,
      opacity: { delay: PAROL_DELAY, duration: 0.2, ease: "linear" },
    },
  },
}

/** 點任意處關閉提示淡入 */
export const GIFT_HINT_ENTER: MotionProps = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE.power3Out },
  },
}
