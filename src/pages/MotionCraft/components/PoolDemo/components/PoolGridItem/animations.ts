import { EASE } from "@/constant/ease"
import type { MotionProps, TargetAndTransition, Variants } from "framer-motion"

/** 九格順時針外圈序（格序按列優先，4 是中間）：散花發牌順序，也是跑馬燈路徑 */
export const SCATTER_RING = [0, 1, 2, 5, 8, 7, 6, 3]

/** 跑馬燈路徑：只繞外圈，中間格中獎時燈繞完最後一圈才收進去停 */
export const MARQUEE_PATH = SCATTER_RING

/** 中間格 */
export const CENTER_CELL = 4

/** 第一拍：整疊（中間格帶著底下一疊）聚焦現身 */
const STACK_IN = 0.3

/** 現身後停多久才散 */
const SCATTER_HOLD = 0.12

/** 散開前整疊往內縮一下，是起飛的預備動作 */
const SCATTER_CHARGE = 0.08

/** 蓄力縮到幾成 */
const CHARGE_SCALE = 0.94

/** 每張的飛行時長：expo 前段衝出去、長尾滑到位；逐張發牌所以比一口氣散開短 */
const SCATTER_FLY = 0.6

/** 發牌間隔：順時針一張接一張離開牌疊 */
const DEAL_STAGGER = 0.07

/** 最後一張（第 8 張）的發牌延遲 */
const LAST_DEAL_DELAY = (SCATTER_RING.length - 1) * DEAL_STAGGER

/** 牌疊每往下一層縮小的比例 */
const STACK_SHRINK = 0.02

/** 牌疊每往下一層暗一階，疊得越深越暗（遮罩不透明度） */
const STACK_DARKEN = 0.04

/** 牌疊最上面那張的暗度（遮罩不透明度） */
const STACK_TOP_SHADE = 0.12

/** 牌疊裡每張歪的角度（按散出順序），正負交錯像隨手疊的一疊，角落露在中間格外 */
const STACK_TILTS = [-7, 6, -5, 7, -6, 5, -7, 6]

/** 格子中心到鄰格中心的距離（自身寬的倍數，含 gap） */
const SCATTER_STEP = 1.09

/** 第二拍起點：停拍完開始蓄力 */
const SCATTER_START = STACK_IN + SCATTER_HOLD

/** 收尾跑馬燈：全部落定後，暗色從左上順時針一格接一格亮回原色，亮一圈就停 */
const SWEEP_START =
  SCATTER_START + SCATTER_CHARGE + LAST_DEAL_DELAY + SCATTER_FLY * 0.6

/** 跑馬燈每格的間隔 */
const SWEEP_STAGGER = 0.06

/** 每格亮回原色的時長：維持同時有五六格在變，整圈才像一道連續的光帶而不是一格格跳 */
const SWEEP_FADE = 0.35

/** 跑馬燈最後一格亮回來的時刻 */
const SWEEP_END =
  SWEEP_START + (SCATTER_RING.length - 1) * SWEEP_STAGGER + SWEEP_FADE

/** 疊在中間格底下的順序：中間最上，之後按散出順序往下疊 */
export const getStackZIndex = (cell: number) =>
  cell === 4 ? 9 : 8 - SCATTER_RING.indexOf(cell)

/** 這張的起飛時刻：蓄力完，按發牌順序排隊 */
const getLaunch = (ring: number) =>
  SCATTER_START + SCATTER_CHARGE + ring * DEAL_STAGGER

/** 牌疊暗色遮罩：疊著時越深越暗，發出去時帶著暗色落定；全部落定後從左上順時針一格接一格亮回原色，亮一圈就停；custom 是格序 */
export const SHADE_VARIANTS: Variants = {
  enter: (cell: number) => ({
    opacity: STACK_TOP_SHADE + SCATTER_RING.indexOf(cell) * STACK_DARKEN,
  }),
  settled: (cell: number) => ({
    opacity: 0,
    transition: {
      duration: SWEEP_FADE,
      // 緩入緩出讓相鄰格的亮度變化接得起來，線性會讀成一格格切換
      ease: "easeInOut",
      delay: SWEEP_START + SCATTER_RING.indexOf(cell) * SWEEP_STAGGER,
    },
  }),
}

/** 天女散花兩拍：① 中間格帶著底下歪疊的一疊一起聚焦現身 → ② 整疊縮一下蓄力，從最上面那張起順時針一張接一張發出去，邊飛邊轉正、亮回來，expo 長尾滑到位，牌疊一張張變薄；中間格被推開後回彈一下 */
export const SCATTER_VARIANTS: Variants = {
  enter: (cell: number) => {
    if (cell === 4) return { opacity: 0, scale: 0.9, x: 0, y: 0, rotate: 0 }
    const column = cell % 3
    const row = Math.floor(cell / 3)
    const ring = SCATTER_RING.indexOf(cell)
    return {
      opacity: 0,
      scale: 0.9 * (1 - (ring + 1) * STACK_SHRINK),
      rotate: STACK_TILTS[ring],
      x: `${-(column - 1) * SCATTER_STEP * 100}%`,
      y: `${-(row - 1) * SCATTER_STEP * 100}%`,
    }
  },
  settled: (cell: number) => {
    if (cell === 4) {
      /** 現身 → 停 → 蓄力縮 → 被推開回彈，總長 */
      const total = SCATTER_START + SCATTER_CHARGE + 0.3
      return {
        opacity: 1,
        scale: [0.9, 1, 1, CHARGE_SCALE, 1],
        x: 0,
        y: 0,
        rotate: 0,
        transition: {
          duration: total,
          times: [
            0,
            STACK_IN / total,
            SCATTER_START / total,
            (SCATTER_START + SCATTER_CHARGE) / total,
            1,
          ],
          ease: [EASE.power3Out, "linear", "easeInOut", EASE.backOut],
          opacity: { duration: 0.15, ease: "linear" },
        },
      }
    }
    const column = cell % 3
    const row = Math.floor(cell / 3)
    const fromX = `${-(column - 1) * SCATTER_STEP * 100}%`
    const fromY = `${-(row - 1) * SCATTER_STEP * 100}%`
    const ring = SCATTER_RING.indexOf(cell)
    const stackScale = 1 - (ring + 1) * STACK_SHRINK
    const tilt = STACK_TILTS[ring]
    const launch = getLaunch(ring)
    const total = launch + SCATTER_FLY
    /** 四個節點：現身完 → 停拍完 → 起飛 → 落定 */
    const times = [
      0,
      STACK_IN / total,
      SCATTER_START / total,
      launch / total,
      1,
    ]
    return {
      opacity: 1,
      x: [fromX, fromX, fromX, fromX, 0],
      y: [fromY, fromY, fromY, fromY, 0],
      scale: [
        0.9 * stackScale,
        stackScale,
        stackScale,
        stackScale * CHARGE_SCALE,
        1,
      ],
      rotate: [tilt, tilt, tilt, tilt, 0],
      transition: {
        duration: total,
        times,
        ease: [EASE.power3Out, "linear", "easeInOut", EASE.expoOut],
        // 跟中間格同一拍現身
        opacity: { duration: 0.15, ease: "linear" },
      },
    }
  },
}

/** 散花觸發：容器露出三成就播，只播一次 */
export const SCATTER_VIEWPORT: MotionProps["viewport"] = {
  once: true,
  amount: 0.3,
}

/** 抽獎鈕列：跑馬燈快繞完時整排上浮，接在收尾後面 */
export const DRAWS_VARIANTS: Variants = {
  enter: { opacity: 0, y: 12 },
  settled: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: EASE.power3Out,
      delay: SWEEP_END - 0.2,
      opacity: { duration: 0.15, ease: "linear", delay: SWEEP_END - 0.2 },
    },
  },
}

/** 起跑信號：九格全亮閃兩下，每次亮 / 滅這麼久 */
export const FLASH_STEP_MS = 100

/** 起跑信號閃幾下 */
export const FLASH_COUNT = 2

/** 起跑：第一步這麼慢，幾步內加速到勻速 */
const SPIN_START_MS = 180
const SPIN_ACCEL_STEPS = 4

/** 勻速：每格這麼久，等結果 */
const SPIN_MIN_MS = 70

/** 起跑第 step 步的間隔：前幾步線性加速，之後勻速 */
export const getSpinDelay = (step: number) =>
  step >= SPIN_ACCEL_STEPS
    ? SPIN_MIN_MS
    : SPIN_START_MS - ((SPIN_START_MS - SPIN_MIN_MS) * step) / SPIN_ACCEL_STEPS

/** 減速：結果回來後再跑這幾圈才停 */
export const LANDING_ROUNDS = 2

/** 減速：間隔從勻速拉長到最後一格這麼久 */
const LANDING_MAX_MS = 360

/** 減速到第 step 步（共 total 步）的間隔：三次方曲線，前段幾乎不慢、最後幾格一格一格爬 */
export const getLandingDelay = (step: number, total: number) =>
  SPIN_MIN_MS + (LANDING_MAX_MS - SPIN_MIN_MS) * (step / total) ** 3

/** 停定前懸半拍 */
export const LANDING_HOLD_MS = 150

// 下面三個目標都要帶上 x / y / rotate：散花進場動過這幾軌，目標缺席 framer 會把格子動畫回散花起點
/** 中獎格點名亮起：脹一下再回來 */
export const WINNER_POP: TargetAndTransition = {
  opacity: 1,
  scale: [1, 1.12, 1],
  x: 0,
  y: 0,
  rotate: 0,
  transition: { duration: 0.3, ease: "easeOut" },
}

/** 次數徽章彈出 */
export const BADGE_POP: MotionProps = {
  initial: { opacity: 0, scale: 0.4 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: EASE.backOut },
  },
}

/** 點名完其餘格讓位轉暗 */
export const LOSER_DIM: TargetAndTransition = {
  opacity: 0.35,
  scale: 1,
  x: 0,
  y: 0,
  rotate: 0,
  transition: { duration: 0.3, ease: "linear" },
}

/** 回到待抽：全格復亮 */
export const CELL_RESET: TargetAndTransition = {
  opacity: 1,
  scale: 1,
  x: 0,
  y: 0,
  rotate: 0,
  transition: { duration: 0.2, ease: "linear" },
}

/** 這次抽到的結果列彈入 */
export const RESULT_ENTER: MotionProps = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE.power3Out },
  },
}

/** 點名完到結果列現身、按鈕解鎖的間隔 ms */
export const RESULT_DELAY_MS = 600

/** 假抽獎接口回結果的延遲 ms */
export const MOCK_POST_MS = 700
