import type { SwapPulseVariant } from "../../types"

/** 縮到最小是在整段的哪裡，換圖也在這一刻 */
const SWAP_PULSE_MIN_OFFSET = 0.4

/**
 * 圖示的縮放：先縮到 0.29 倍，再彈回原大小。
 * origin：530 毫秒，彈回時先到 1.07 倍再停
 * quick：300 毫秒，直接回到 1 倍
 */
export const SWAP_PULSE_SCALES: Record<
  SwapPulseVariant,
  { duration: number; keyframes: Keyframe[] }
> = {
  origin: {
    duration: 530,
    keyframes: [
      { transform: "scale(1)", easing: "ease-in" },
      {
        transform: "scale(0.29)",
        offset: SWAP_PULSE_MIN_OFFSET,
        easing: "ease-out",
      },
      { transform: "scale(1.07)", offset: 0.78, easing: "ease-in-out" },
      { transform: "scale(1)" },
    ],
  },
  quick: {
    duration: 300,
    keyframes: [
      { transform: "scale(1)", easing: "ease-in" },
      {
        transform: "scale(0.29)",
        offset: SWAP_PULSE_MIN_OFFSET,
        easing: "ease-out",
      },
      { transform: "scale(1)" },
    ],
  },
}

/** 其中一面的顯示：縮到最小的那一刻直接換，不淡入淡出；isShown 是換完之後這一面看不看得到 */
export const getSwapPulseFaceKeyframes = (isShown: boolean): Keyframe[] => [
  { opacity: isShown ? 0 : 1, offset: 0 },
  { opacity: isShown ? 0 : 1, offset: SWAP_PULSE_MIN_OFFSET },
  { opacity: isShown ? 1 : 0, offset: SWAP_PULSE_MIN_OFFSET },
  { opacity: isShown ? 1 : 0, offset: 1 },
]
