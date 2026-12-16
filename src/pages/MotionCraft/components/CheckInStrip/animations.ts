import { EASE } from "@/constant/ease"
import type { MotionProps, TargetAndTransition, Variants } from "framer-motion"

/**
 * 簽到進程編排：
 * light → 逐格點亮，已簽日依序蓋章、滾到今天亮起
 **/
export type CheckInRecipeKey = "light"

/**
 * 每格的簽到狀態：
 * signed → 已簽
 * today → 今天
 * future → 未到
 **/
export type CheckInState = "signed" | "today" | "future"

/** 每格的 custom：列序、狀態、今天的列序、整排起跑的延後 */
export type CheckInItemCustom = {
  index: number
  state: CheckInState
  todayIndex: number
  offset: number
}

/** 整排進視口才起跑 */
export const CHECKIN_VIEWPORT = { once: true, amount: 0.3 }

/** 簽到進程一組編排：格子、已簽勾章、今天金底、今天鈴鐺 */
export type CheckInRecipe = {
  cell: Variants
  stamp: Variants
  gold: Variants
  bell: Variants
}

/** 逐格點亮：第一格起跑前停一拍 */
const LIGHT_HOLD = 0.1

/** 逐格點亮：已簽日一格接一格的間隔 */
const LIGHT_STEP = 0.12

/** 逐格點亮：今天在最後一個已簽日之後多等這麼久才亮 */
const LIGHT_TODAY_GAP = 0.1

/** 逐格點亮：這格的起跑時刻，已簽日按列序排、今天接在最後一個已簽日後，整排再加上起跑延後 */
const getLightDelay = ({
  index,
  state,
  todayIndex,
  offset,
}: CheckInItemCustom) =>
  offset +
  (state === "today"
    ? LIGHT_HOLD + todayIndex * LIGHT_STEP + LIGHT_TODAY_GAP
    : LIGHT_HOLD + index * LIGHT_STEP)

/** 逐格點亮：滾到今天置中的時長，與點亮波浪同長，波浪掃到哪滾到哪 */
export const getLightGlideDuration = (todayIndex: number) =>
  LIGHT_HOLD + todayIndex * LIGHT_STEP + LIGHT_TODAY_GAP

/** 逐格點亮：滾動曲線 */
export const LIGHT_GLIDE_EASE = EASE.power2Out

/** 勾章蓋上：放大淡入縮回原位 */
const STAMP_POP: TargetAndTransition = {
  opacity: 1,
  scale: 1,
  transition: {
    duration: 0.3,
    ease: EASE.backOut,
    opacity: { duration: 0.12, ease: "linear" },
  },
}

/** 簽到進程候選 */
export const CHECKIN_RECIPES: Record<CheckInRecipeKey, CheckInRecipe> = {
  // 整排原地不動；已簽日由左到右蓋章並轉暗，滾動跟著波浪走，掃到今天時金底亮起、鈴鐺落下、整格 punch 一拍
  light: {
    cell: {
      enter: { opacity: 1, scale: 1 },
      settled: (custom: CheckInItemCustom) => {
        const delay = getLightDelay(custom)
        if (custom.state === "signed")
          return {
            opacity: 0.4,
            transition: { duration: 0.3, ease: "linear", delay: delay + 0.1 },
          }
        if (custom.state === "today")
          return {
            scale: [1, 1.08, 1],
            transition: { duration: 0.35, ease: "easeOut", delay },
          }
        return {}
      },
    },
    stamp: {
      enter: { opacity: 0, scale: 1.6 },
      settled: (custom: CheckInItemCustom) => {
        const delay = getLightDelay(custom)
        return {
          ...STAMP_POP,
          transition: {
            duration: 0.3,
            ease: EASE.backOut,
            delay,
            opacity: { duration: 0.12, ease: "linear", delay },
          },
        }
      },
    },
    gold: {
      enter: { opacity: 0 },
      settled: (custom: CheckInItemCustom) => ({
        opacity: 1,
        transition: {
          duration: 0.25,
          ease: "linear",
          delay: getLightDelay(custom),
        },
      }),
    },
    bell: {
      enter: { opacity: 0, y: -10 },
      settled: (custom: CheckInItemCustom) => {
        const delay = getLightDelay(custom) + 0.05
        return {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.35,
            ease: EASE.backOut,
            delay,
            opacity: { duration: 0.12, ease: "linear", delay },
          },
        }
      },
    },
  },
}

/** 抽完獎回到日格：原本的獎勵圖翻走 */
export const COIN_FLIP_OUT: TargetAndTransition = {
  rotateY: 90,
  opacity: 0,
  transition: { duration: 0.2, ease: "easeIn" },
}

/** 抽完獎回到日格：抽到的獎翻進來接上 */
export const PRIZE_FLIP_IN: MotionProps = {
  initial: { rotateY: -90, opacity: 0 },
  animate: {
    rotateY: 0,
    opacity: 1,
    transition: {
      duration: 0.35,
      ease: EASE.backOut,
      delay: 0.2,
      opacity: { duration: 0.1, ease: "linear", delay: 0.2 },
    },
  },
}

/** 抽完獎回到日格：獎翻正後勾章蓋上 */
export const CLAIMED_STAMP_POP: MotionProps = {
  initial: { opacity: 0, scale: 1.6 },
  animate: {
    ...STAMP_POP,
    transition: {
      duration: 0.3,
      ease: EASE.backOut,
      delay: 0.5,
      opacity: { duration: 0.12, ease: "linear", delay: 0.5 },
    },
  },
}

/** 把橫向滾動容器第 index 格置中要滾到的 scrollLeft，頭尾由瀏覽器自己夾 */
export const getCenterScrollLeft = (scroller: HTMLElement, index: number) => {
  const child = scroller.children[index] as HTMLElement | undefined
  if (!child) return 0
  return child.offsetLeft + child.offsetWidth / 2 - scroller.clientWidth / 2
}
