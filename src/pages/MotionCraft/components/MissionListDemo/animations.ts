import {
  getDealCardTransition,
  getDealDelay,
  LIST_RECIPES,
  tempo,
  type ListItemCustom,
} from "../../animations"
import { CHECKIN_TODAY_INDEX } from "../../constants"
import { getLightGlideDuration } from "../CheckInStrip/animations"
import { BOARD_CHECKIN_START } from "./components/RewardBoard/animations"
import { EASE } from "@/constant/ease"
import type {
  MotionProps,
  ValueAnimationTransition,
  Variants,
} from "framer-motion"

/** 列表起跑延後：看板 0 起、循環任務 +0.15 依序浮出；看板裡的簽到進程點亮波浪掃到今天那一刻才開始發牌 */
const MISSION_LIST_START =
  BOARD_CHECKIN_START + getLightGlideDuration(CHECKIN_TODAY_INDEX)

/** 任務卡疊牌攤開：牌疊疊在第一張的位置，等循環任務落定才攤開；之後每張滾到才從上一張底下滑出一格 */
export const MISSION_DEAL_CARD: Variants = {
  enter: LIST_RECIPES.deal.card.enter,
  settled: (custom: ListItemCustom) => ({
    y: 0,
    scale: 1,
    opacity: 1,
    transition: getDealCardTransition(custom, MISSION_LIST_START),
  }),
}

/** 棒棒糖條的起跑：跟著延後的卡走，卡大半到位才長 */
const getMissionBarDelay = (custom: ListItemCustom) =>
  getDealDelay(custom) + tempo(0.35) + MISSION_LIST_START

/** 條紋 tile 邊長 px：-45° 斜紋橫向滑一個 tile 寬就回到原樣，滾動距離取它的整數倍才無縫 */
const CANDY_TILE = 36

/** 填充時條紋多滾兩個 tile，糖棒邊伸邊轉；與 SCSS 條紋層左外擴同值 */
const CANDY_ROLL = CANDY_TILE * 2

/** 填充時長跟距離走：0% 0.6s → 100% 1.6s */
const getCandyDuration = (percent: number) => 0.6 + 1.0 * (percent / 100)

/** 棒棒糖條的 custom：列序、排隊器，加上這條的進度 */
export type CandyBarCustom = ListItemCustom & { percent: number }

/** 條位移：全寬的條往左藏掉未填的部分，卡在牌疊裡大半到位才長，power3Out 長尾落定 */
export const CANDY_FILL_VARIANTS: Variants = {
  enter: { x: "-100%" },
  settled: (custom: CandyBarCustom) => ({
    x: `${custom.percent - 100}%`,
    transition: {
      duration: getCandyDuration(custom.percent),
      ease: EASE.power3Out,
      delay: getMissionBarDelay(custom),
    },
  }),
}

/** 條紋滾動：跟填充同一條曲線同一刻落定，填滿條紋就停 */
export const CANDY_STRIPES_VARIANTS: Variants = {
  enter: { x: 0 },
  settled: (custom: CandyBarCustom) => ({
    x: CANDY_ROLL,
    transition: {
      duration: getCandyDuration(custom.percent),
      ease: EASE.power3Out,
      delay: getMissionBarDelay(custom),
    },
  }),
}

/**
 * 入帳飛行一顆：
 * kind → cash 彩金 / parol 入場券
 * from / to → 起訖點，相對面板
 **/
export type RewardFlight = {
  id: number
  kind: "cash" | "parol"
  label: string
  from: { x: number; y: number }
  to: { x: number; y: number }
}

/** 兩顆 chip 錯開起飛的間隔 s */
const FLIGHT_STAGGER = 0.08

/** 入帳飛行：chip 原地提起脹一下 → 拋物弧衝向看板欄位 → 收小扎入；彈窗殼同時在淡出，chip 讀成從彈窗脫離 */
export const buildRewardFlightAnim = (
  flight: RewardFlight,
  order: number,
): MotionProps => {
  const dx = flight.to.x - flight.from.x
  const dy = flight.to.y - flight.from.y
  const delay = order * FLIGHT_STAGGER
  return {
    initial: {
      left: flight.from.x,
      top: flight.from.y,
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
    },
    animate: {
      x: [0, 0, dx / 2 - 24, dx],
      y: [0, -12, dy / 2 - 48, dy],
      scale: [1, 1.15, 1, 0.5],
      opacity: [1, 1, 1, 0],
      transition: {
        delay,
        duration: 0.8,
        times: [0, 0.25, 0.65, 1],
        ease: ["easeOut", "easeIn", "easeOut"],
        opacity: {
          delay,
          duration: 0.8,
          times: [0, 0.25, 0.9, 1],
          ease: "linear",
        },
      },
    },
  }
}

/** 看板數字入帳：從當前值滾到新值 */
export const BOARD_ROLL_TRANSITION: ValueAnimationTransition<number> = {
  duration: 0.6,
  ease: EASE.power3Out,
}
