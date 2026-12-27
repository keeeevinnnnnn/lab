import type { FlipShadowVariant } from "../../types"

/** 翻面底下有沒有影子 */
// prettier-ignore
export const FLIP_SHADOW_OPTIONS: { value: FlipShadowVariant; label: string; note: string }[] = [
  { value: "shadow", label: "A 有影子", note: "硬幣翻到側面時影子縮窄，翻正時影子變回來" },
  { value: "plain", label: "B 沒有影子", note: "對照用：只有硬幣自己翻" },
]
