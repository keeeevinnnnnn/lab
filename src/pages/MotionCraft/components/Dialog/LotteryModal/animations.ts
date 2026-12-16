import { EASE } from "@/constant/ease"
import type {
  MotionProps,
  TargetAndTransition,
  ValueAnimationTransition,
  Variants,
} from "framer-motion"

/** 跑燈路徑：外圈 8 格順時針從左上開始，值是 DOM 序；中間格不在路徑上 */
export const LOTTERY_RING = [0, 1, 2, 5, 8, 7, 6, 3]

/** 中間格的 DOM 序 */
export const LOTTERY_CENTER_CELL = 4

/** 亮相順序：順時針繞外圈從左上開始，中間格壓軸，值是 DOM 序 */
export const LOTTERY_ENTER_ORDER = [...LOTTERY_RING, LOTTERY_CENTER_CELL]

/** 彈窗殼默認 scale 進場落定後格子才開始亮相(s) */
const SHELL_SETTLE = 0.4

/** 格子亮相的錯拍，順時針一格接一格 */
const CELL_STAGGER = 0.05

/** 獎品格亮相：殼落定後順時針依序蓋章彈入、中間格最後，custom 是亮相序 */
export const LOTTERY_CELL_VARIANTS: Variants = {
  enter: { opacity: 0, scale: 1.15 },
  settled: (enterIndex: number) => {
    const delay = SHELL_SETTLE + enterIndex * CELL_STAGGER
    return {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.3,
        ease: EASE.backOut,
        delay,
        opacity: { duration: 0.12, ease: "linear", delay },
      },
    }
  },
}

/** 格子全到齊的時刻 */
const CELLS_SETTLED = SHELL_SETTLE + LOTTERY_ENTER_ORDER.length * CELL_STAGGER

/** 底部狀態文字 & Draw：格子到齊後一起浮上來 */
export const LOTTERY_FOOTER_ENTER: MotionProps = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: EASE.power3Out,
      delay: CELLS_SETTLED,
      opacity: { duration: 0.2, ease: "linear", delay: CELLS_SETTLED },
    },
  },
}

/** 空轉：等結果期間一圈 0.6s 等速無限跑，結果回來由組件 stop 接落點 */
export const LOTTERY_IDLE_SPIN: ValueAnimationTransition<number> = {
  duration: 0.6,
  ease: "linear",
  repeat: Infinity,
}

/** 落點前再多跑的圈數 */
export const LOTTERY_LANDING_ROUNDS = 2

/** 落點段：從當前格一路減速停在中獎格 */
export const LOTTERY_LANDING: ValueAnimationTransition<number> = {
  duration: 2.4,
  ease: EASE.power2Out,
}

/** 中獎是中間格：燈在外圈停下後懸這麼久再收進中間 */
export const LOTTERY_CENTER_HOLD_MS = 250

/** 落點倒數這幾格開始，每跳一格 tick 一下 */
export const LOTTERY_TICK_STEPS = 3

/** 落點倒數的 tick：跳到這格時輕輕一脹 */
export const LOTTERY_TICK: TargetAndTransition = {
  opacity: 1,
  scale: [1, 1.08, 1],
  transition: { duration: 0.18, ease: "easeOut" },
}

/** 中獎格停下那一拍的 punch */
export const LOTTERY_WINNER_PUNCH: TargetAndTransition = {
  opacity: 1,
  scale: [1, 1.15, 1],
  transition: { duration: 0.35, ease: "easeOut" },
}

/** 停定收束：其餘格從燈停下的位置兩側往外依序轉暗，distance 是離停點幾格 */
export const getLoserDim = (distance: number): TargetAndTransition => ({
  opacity: 0.4,
  scale: 1,
  transition: { duration: 0.25, ease: "linear", delay: distance * 0.04 },
})

/** 外圈兩格的最短距離，順時針逆時針取近的 */
export const getRingDistance = (a: number, b: number) => {
  const raw = Math.abs(a - b)
  return Math.min(raw, LOTTERY_RING.length - raw)
}

/** 中獎格停下後多久換結果文字 & Collect */
export const LOTTERY_COLLECT_DELAY_MS = 600

/** 狀態文字換句：舊句上飄淡出、新句從下浮入 */
export const LOTTERY_TEXT_SWAP: MotionProps = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE.power3Out },
  },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15, ease: "easeIn" } },
}

/** 按鈕換面（Draw → Collect 兩張圖疊放）：舊面上飄淡出、新面從下浮入，兩面重疊不留空檔 */
export const LOTTERY_FACE_SWAP: MotionProps = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE.power3Out },
  },
  exit: { opacity: 0, y: -6, transition: { duration: 0.2, ease: "easeIn" } },
}

/** 假抽獎接口回結果的延遲 ms */
export const LOTTERY_MOCK_POST_MS = 700
