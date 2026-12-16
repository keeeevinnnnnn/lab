import { EASE } from "@/constant/ease"
import type {
  DOMKeyframesDefinition,
  MotionProps,
  ValueAnimationTransition,
} from "framer-motion"

/** 條紋 tile 邊長 px，與 SCSS 條紋 tile 同值 */
const CANDY_TILE = 36

/** 填充時條紋多滾兩個 tile，與 SCSS 條紋層左外擴同值 */
export const CYCLE_CANDY_ROLL = CANDY_TILE * 2

/** 看板家族的錯拍：排在 RewardBoard 之後 */
const CYCLE_ENTER_DELAY = 0.15

/** 區塊進場：浮出水面，跟 RewardBoard、ClaimAll 同一款看板進場，縮小下沉 → 強減速浮起落定 */
export const CYCLE_ENTER: MotionProps = {
  initial: { opacity: 0, y: 48, scale: 0.96 },
  whileInView: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      delay: CYCLE_ENTER_DELAY,
      opacity: { duration: 0.3, ease: "linear", delay: CYCLE_ENTER_DELAY },
    },
  },
  viewport: { once: true, amount: 0.3 },
}

/** 首次填充：殼大半落定才長，時長跟距離走 */
export const buildCycleFillTransition = (
  percent: number,
): ValueAnimationTransition<number> => ({
  duration: 0.6 + 1.0 * (percent / 100),
  ease: EASE.power3Out,
  delay: CYCLE_ENTER_DELAY + 0.5,
})

/** 投注進來：從當前值滑到新值 */
export const CYCLE_UPDATE_TRANSITION: ValueAnimationTransition<number> = {
  duration: 0.6,
  ease: EASE.power3Out,
}

/** 滿一輪：先衝到滿格 */
export const CYCLE_COMPLETE_TRANSITION: ValueAnimationTransition<number> = {
  duration: 0.45,
  ease: EASE.power3Out,
}

/** 滿格後停多久再歸零續長 ms */
export const CYCLE_RESET_HOLD_MS = 250

/** 輪數 & 獎勵 chip 入帳 punch */
export const CYCLE_PUNCH_KEYFRAMES: DOMKeyframesDefinition = {
  scale: [1, 1.2, 1],
}
