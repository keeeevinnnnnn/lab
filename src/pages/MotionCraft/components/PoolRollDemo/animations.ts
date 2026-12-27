import type { PoolRollVariant } from "../../types"

/** 數字帶往上捲 steps 格，交給瀏覽器播 */
export const getPoolRollKeyframes = (steps: number): Keyframe[] => [
  { transform: "translateY(0)" },
  { transform: `translateY(${(-steps / (steps + 1)) * 100}%)` },
]

/**
 * 一條數字帶捲多久、晚多久起跑（毫秒），全程等速。
 * carry：一起起跑，捲得越多格越晚停，時長 = 400 + 250 × √格數
 * zero：每條 1200，由左到右每條晚 80 起跑
 */
export const getPoolRollTiming = (
  variant: PoolRollVariant,
  steps: number,
  movingIndex: number,
): KeyframeAnimationOptions =>
  variant === "zero"
    ? {
        duration: 1200,
        delay: movingIndex * 80,
        easing: "linear",
        fill: "both",
      }
    : {
        duration: 400 + 250 * Math.sqrt(steps),
        easing: "linear",
        fill: "both",
      }
