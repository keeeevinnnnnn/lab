/** 按住要多久才算確認（毫秒） */
export const HOLD_MS = 2000

/** 整條填滿時放手，退回要多久（毫秒）；只填一部分就照比例更短 */
export const HOLD_BACK_MS = 200

/** 按住的填充：從左往右等速填滿，交給瀏覽器播，放手時倒著播回去 */
export const HOLD_FILL_KEYFRAMES: Keyframe[] = [
  { transform: "scaleX(0)" },
  { transform: "scaleX(1)" },
]
