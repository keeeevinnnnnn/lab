import type { Transition } from "framer-motion"

/** 章節導覽與步驟列的選中底滑到新的一項 */
export const SPEC_NAV_MOVE: Transition = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
}
