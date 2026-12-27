import type { SwapPulseVariant } from "../../types"

/** 縮到最小時換面的兩種時長 */
// prettier-ignore
export const SWAP_PULSE_OPTIONS: { value: SwapPulseVariant; label: string; note: string }[] = [
  { value: "origin", label: "A 0.53 秒", note: "縮到最小換圖，彈回時稍微過頭再停" },
  { value: "quick", label: "B 0.3 秒", note: "壓在互動回饋的時間內，彈回不過頭" },
]
