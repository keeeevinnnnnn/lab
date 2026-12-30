import { EASE } from "@/constant/ease"
import type { Transition } from "framer-motion"

/** 面板上緣的尖角：換一個字就滑到那個字底下，第一次出現只淡入 */
export const CARD_TIP_MOVE: Transition = {
  duration: 0.18,
  ease: EASE.power3Out,
}
