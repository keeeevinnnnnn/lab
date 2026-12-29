import {
  formatPickAmount,
  getPickFigures,
  PICK_BOOST_ROLL,
} from "../PickCardDemo/constants"
import { range } from "lodash"

/**
 * 贏了之後，結算金額的五種出場：
 * clash → 燈暗相撞
 * fall → 穿過加成
 * stars → 星星灌滿
 * camera → 鏡頭帶路
 * now → 第一版的算式，樣式要改圖
 **/
export type SumWay = "clash" | "fall" | "stars" | "camera" | "now"

/** 贏了還是輸了 */
export type SumOutcome = "win" | "lose"

/** 卡片上可以換的做法，順序跟對照頁一樣 */
// prettier-ignore
export const SUM_OPTIONS: { value: SumWay; label: string; note: string }[] = [
  { value: "clash", label: "1 燈暗相撞", note: "獎金和加碼從上面飛下來對撞，撞出總額" },
  { value: "fall", label: "2 穿過加成", note: "獎金往下掉，穿過 +80% 變成總額再落地" },
  { value: "stars", label: "3 星星灌滿", note: "+80% 射出星星，每到一顆金額就漲一截" },
  { value: "camera", label: "4 鏡頭帶路", note: "鏡頭先看獎金與加碼，再帶到下面的總額" },
  { value: "now", label: "5 算式版", note: "對照用：先寫算式再拍總額，樣式要改圖" },
]

/** 輸了的說明，每一種做法都一樣 */
export const SUM_LOSE_NOTE = "輸了都一樣安靜：獎金浮上來，+80% 變暗"

/** 可以換成輸了看看 */
export const SUM_OUTCOMES: { value: SumOutcome; label: string }[] = [
  { value: "win", label: "贏了" },
  { value: "lose", label: "輸了" },
]

/** 加碼幾成 */
export const SUM_BOOST = PICK_BOOST_ROLL[PICK_BOOST_ROLL.length - 1]
/** 星星灌滿：幾顆星、金額漲幾次 */
export const SUM_SHOT_COUNT = 12
/** 最多噴開幾團星星、一團有幾顆 */
export const SUM_BURST_COUNT = 2
export const SUM_SPARK_COUNT = 12

/** 獎金與總額 → 畫面上要出現的字，widths 是原本字級的寬（寬 390 時的 px） */
const getSumAmount = (
  bonus: number,
  total: number,
  widths: { bonusWidth: number; totalWidth: number },
) => ({
  ...widths,
  figures: getPickFigures(bonus, total),
  /** 總額一次漲一截會依序出現的字，最後一個就是總額 */
  totalSteps: range(SUM_SHOT_COUNT + 1).map((step) =>
    formatPickAmount(bonus + ((total - bonus) * step) / SUM_SHOT_COUNT),
  ),
})
/** 一組金額 */
export type SumAmount = ReturnType<typeof getSumAmount>

/** 金額有多長 */
export const SUM_AMOUNTS = {
  normal: getSumAmount(18, 32.4, { bonusWidth: 71, totalWidth: 86 }),
  large: getSumAmount(6858, 12344.4, { bonusWidth: 103, totalWidth: 139 }),
}

/** 窗的中心（從窗的左上角算起，寬 390 時的 px） */
export const SUM_CENTER = { x: 184, y: 254 }
/** 總額停下來的位置 */
export const SUM_TOTAL_SPOT = { x: 184, y: 447 }
/** 上面加碼那格的中心 */
export const SUM_BOOST_SPOT = { x: 270.5, y: 197 }
/** 上面獎金那格靠右對齊的那條線、上下的中線 */
const BONUS_EDGE = { right: 300, y: 140 }

/** 上面獎金那格的中心，字越長越往左 */
export const getSumBonusSpot = ({ bonusWidth }: SumAmount) => ({
  x: BONUS_EDGE.right - bonusWidth / 2,
  y: BONUS_EDGE.y,
})

/** 牌落定後停多久才出現結果的字（ms） */
export const SUM_RESULT_AT = 200
/** 金額站穩後多久算播完（ms） */
export const SUM_TAIL_MS = 300
/** 慢放的倍率 */
export const SUM_SLOW_RATE = 0.25
