/** 硬幣翻半圈：慢起慢停，交給瀏覽器播 */
export const FLIP_SHADOW_TIMING: KeyframeAnimationOptions = {
  duration: 700,
  easing: "cubic-bezier(0.65, 0, 0.35, 1)",
  fill: "forwards",
}

/** 硬幣從第 turn - 1 個半圈翻到第 turn 個半圈 */
export const getFlipCoinKeyframes = (turn: number): Keyframe[] => [
  { transform: `rotateY(${(turn - 1) * 180}deg)` },
  { transform: `rotateY(${turn * 180}deg)` },
]

/**
 * 影子跟著翻面變窄再變寬：寬度倍率 = 0.2 + 0.8 × |cos 翻轉角|。
 * 每 45 度取一點，跟硬幣用同一組時長與曲線，所以每一刻都對得上
 */
export const FLIP_SHADOW_KEYFRAMES: Keyframe[] = [
  { transform: "scaleX(1)" },
  { transform: "scaleX(0.766)" },
  { transform: "scaleX(0.2)" },
  { transform: "scaleX(0.766)" },
  { transform: "scaleX(1)" },
]
