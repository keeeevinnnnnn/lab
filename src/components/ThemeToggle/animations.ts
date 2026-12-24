import type { TargetAndTransition } from "framer-motion"

/** 深淺切換 hover：整顆微亮，不放大（貼著側欄邊） */
export const THEME_TOGGLE_HOVER: TargetAndTransition = {
  filter: "brightness(1.08)",
  transition: { duration: 0.2, ease: "easeOut" },
}

/** 深淺切換按下：往內縮 */
export const THEME_TOGGLE_TAP: TargetAndTransition = {
  scale: 0.95,
  transition: { duration: 0.1, ease: "easeOut" },
}
