import { EASE } from "@/constant/ease"
import type {
  MotionProps,
  TargetAndTransition,
  Transition,
} from "framer-motion"

/** 導覽的分類：原地展開收起，下面的跟著讓位 */
export const SPEC_NAV_GROUP_FOLD: MotionProps = {
  initial: { height: 0, opacity: 0 },
  animate: {
    height: "auto",
    opacity: 1,
    transition: {
      height: { duration: 0.36, ease: EASE.power3Out },
      opacity: { duration: 0.2, ease: "linear", delay: 0.08 },
    },
  },
  exit: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.24, ease: EASE.power3Out },
      opacity: { duration: 0.12, ease: "linear" },
    },
  },
}

/** 示意畫面上圈住重點的框：從外面收到位 */
export const SPEC_SCREEN_MARK_FRAME: MotionProps = {
  initial: { opacity: 0, scale: 1.04 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.28,
      ease: EASE.power3Out,
      delay: 0.08,
      opacity: { duration: 0.14, ease: "linear", delay: 0.08 },
    },
  },
}

/** 框旁邊的標籤：框到位才從框後面滑出來 */
export const SPEC_SCREEN_MARK_TEXT: MotionProps = {
  initial: { opacity: 0, x: -6 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.2, ease: EASE.power3Out, delay: 0.24 },
  },
}

/** 返回條：從上緣滑下來，收的時候往上退 */
export const SPEC_BACK_ENTER: MotionProps = {
  initial: { opacity: 0, y: -20 },
  animate: {
    opacity: 1,
    y: 8,
    transition: {
      duration: 0.4,
      ease: EASE.power3Out,
      delay: 0.2,
      opacity: { duration: 0.2, ease: "linear", delay: 0.2 },
    },
  },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18, ease: "easeIn" } },
}

/** 「回到起始畫面」鈕 hover：整顆微亮 */
export const SPEC_RESET_HOVER: TargetAndTransition = {
  filter: "brightness(1.14)",
  transition: { duration: 0.2, ease: "easeOut" },
}

/** 示意畫面的說明換一句：跟畫面同一刻換字，新的一句從半透明亮回來 */
export const SPEC_SCREEN_CAPTION_SWAP: MotionProps = {
  initial: { opacity: 0.6 },
  animate: {
    opacity: 1,
    transition: { duration: 0.1, ease: "linear" },
  },
}

/**
 * 示意畫面裡並排的一格（放在 popLayout 的 AnimatePresence 裡）：
 * 被拿掉時原地縮小淡掉，其餘的格子滑過去補位；
 * 再出現時等別的格子讓出位置才長回來
 */
export const SPEC_SCREEN_ITEM_MOVE: MotionProps = {
  layout: "position",
  initial: { opacity: 0, scale: 0.9 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.22, ease: "easeOut", delay: 0.12 },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: 0.14, ease: "easeIn" },
  },
  transition: { layout: { type: "spring", duration: 0.36, bounce: 0 } },
}

/** 示意畫面裡整塊出現或消失的區塊：原地展開或收起，下面的跟著讓位 */
export const SPEC_SCREEN_FOLD: MotionProps = {
  initial: { height: 0, opacity: 0 },
  animate: {
    height: "auto",
    opacity: 1,
    transition: {
      height: { duration: 0.36, ease: EASE.power3Out },
      opacity: { duration: 0.2, ease: "linear", delay: 0.1 },
    },
  },
  exit: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.3, ease: EASE.power3Out },
      opacity: { duration: 0.1, ease: "linear" },
    },
  },
}

/** 展開列的框：往下長出來，收起時直接蓋過內容 */
export const SPEC_MORE_FOLD: MotionProps = {
  initial: { height: 0 },
  animate: {
    height: "auto",
    transition: { duration: 0.3, ease: EASE.power3Out },
  },
  exit: { height: 0, transition: { duration: 0.2, ease: EASE.power3Out } },
}

/** 展開列的內容：跟框同時開始，才不會先看到一塊空白 */
export const SPEC_MORE_BODY: MotionProps = {
  initial: { opacity: 0, y: -6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: EASE.power3Out,
      opacity: { duration: 0.14, ease: "linear" },
    },
  },
}

/** 示意畫面裡整層出現或消失的東西（手機、遮罩）：原地淡入淡出 */
export const SPEC_SCREEN_FADE: MotionProps = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.22, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: "easeIn" } },
}

/** 示意畫面裡置中的彈窗：從略小長出來，退場更快 */
export const SPEC_SCREEN_DIALOG_POP: MotionProps = {
  initial: { opacity: 0, scale: 0.94 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: EASE.power3Out,
      opacity: { duration: 0.15, ease: "linear" },
    },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.14, ease: "easeIn" },
  },
}

/** 示意畫面裡貼底的彈窗：從底下升上來，退場往下收 */
export const SPEC_SCREEN_SHEET_RISE: MotionProps = {
  initial: { y: "100%" },
  animate: { y: 0, transition: { duration: 0.36, ease: EASE.power3Out } },
  exit: { y: "100%", transition: { duration: 0.2, ease: "easeIn" } },
}

/** 示意畫面的彈窗換了一句話：新的字淡入一次，外框不動 */
export const SPEC_SCREEN_TEXT_SWAP: MotionProps = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.12, ease: "linear" } },
}

/** 章節導覽與步驟列的選中底滑到新的一項 */
export const SPEC_NAV_MOVE: Transition = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
}
