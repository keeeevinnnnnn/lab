/** 切語言：換掉的字從半透明亮回來 */
export const BOARD_LANG_SWAP: Keyframe[] = [{ opacity: 0.35 }, { opacity: 1 }]

/** 切語言的時間與曲線 */
export const BOARD_LANG_SWAP_TIMING: KeyframeAnimationOptions = {
  duration: 200,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
}
