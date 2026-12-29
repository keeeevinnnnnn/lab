import { TRACK_EASE, type TrackKey, type TrackPlayer } from "../../tracks"
import { PICK_BONUS_ROLL, PICK_ROLL_STEPS } from "../PickCardDemo/constants"
import { playPickRoll } from "../PickCardDemo/playRoll"
import { SUM_SHOT_COUNT } from "./constants"
import type {
  SumBurst,
  SumPart,
  SumPlan,
  SumPose,
  SumShot,
} from "./plans/types"
import { range } from "lodash"

const { out, inOut, quadIn, step } = TRACK_EASE

/** 會動的部分各是畫面上的哪一個、給開發看時怎麼叫 */
export const SUM_PARTS: { part: SumPart; selector: string; label: string }[] = [
  { part: "window", selector: "[data-window='table']", label: "整個窗" },
  { part: "dark", selector: ".sumMarks-dark", label: "壓暗整個窗" },
  { part: "veil", selector: ".sumMarks-veil", label: "壓暗牌與大字" },
  {
    part: "bonus",
    selector: ".pickTable-value--bonus",
    label: "上面獎金那格",
  },
  {
    part: "boost",
    selector: ".pickTable-value--boost",
    label: "上面加碼那格",
  },
  { part: "flyBonus", selector: ".sumMarks-fly--bonus", label: "飛的獎金" },
  { part: "flyBoost", selector: ".sumMarks-fly--boost", label: "飛的加碼" },
  { part: "total", selector: ".sumMarks-fly--total", label: "總額" },
  { part: "keep", selector: ".pickTable-amount--lose", label: "輸了的獎金" },
  { part: "cards", selector: ".pickTable-cards", label: "兩張牌" },
  { part: "confirm", selector: ".pickTable-confirmWrap", label: "CONFIRM" },
]

/** 沒寫到的屬性就是原本的樣子 */
export const SUM_STILL: Record<keyof SumPose, TrackKey[]> = {
  opacity: [[0, 1]],
  x: [[0, 0]],
  y: [[0, 0]],
  scale: [[0, 1]],
  scaleX: [[0, 1]],
  scaleY: [[0, 1]],
  tilt: [[0, 0]],
}

/** 一團星星噴開 & 圈擴出去 */
const playBurst = (
  play: TrackPlayer,
  burst: number,
  { at, x, y, count, reach, flat, ms, ring }: SumBurst,
  unit: number,
) => {
  const name = `.sumMarks-burst--${burst}`
  const spot = `translate(${x * unit}px, ${y * unit}px)`
  range(count).forEach((index) => {
    const angle =
      ((index * (360 / count) + (index % 2 ? 9 : -6)) * Math.PI) / 180
    const far = index % 2 ? reach * 0.8 : reach
    const size = index % 3 ? 1.1 : 1.6
    const fadeAt = at + ms * 0.63
    play(
      `${name} .sumMarks-spark--${index}`,
      {
        opacity: [
          [0, 0],
          [at, 1, step],
          [fadeAt, 1],
          [at + ms, 0, inOut],
        ],
        done: [
          [at, 0.12],
          [fadeAt, 0.9, out],
          [at + ms, 1, inOut],
        ],
        scale: [
          [at, size],
          [fadeAt, size * 0.8, out],
          [at + ms, 0.2, inOut],
        ],
      },
      ({ opacity, done, scale }) => ({
        opacity,
        transform: `translate(${(x + Math.cos(angle) * far * done) * unit}px, ${(y + Math.sin(angle) * far * flat * done) * unit}px) rotate(${180 * done}deg) scale(${scale})`,
      }),
    )
  })
  if (!ring) return
  play(
    `${name} .pickTable-ring`,
    {
      opacity: [
        [0, 0],
        [at, 0.9, step],
        [at + 360, 0, out],
      ],
      scale: [
        [at, 0.5],
        [at + 360, ring, out],
      ],
    },
    ({ opacity, scale }) => ({
      opacity,
      transform: `${spot} scale(${scale})`,
    }),
  )
}

/** 一顆射向總額的星星：越飛越大，快到時縮進去 */
const playShot = (
  play: TrackPlayer,
  index: number,
  { at, hitAt, x, y }: SumShot,
  unit: number,
) => {
  const nearAt = at + (hitAt - at) * 0.85
  play(
    `.sumMarks-shot--${index}`,
    {
      x,
      y,
      opacity: [
        [0, 0],
        [at, 1, step],
        [hitAt, 0, step],
      ],
      scale: [
        [at, 1.5],
        [nearAt, 2.8],
        [hitAt, 0.5, quadIn],
      ],
      turn: [
        [at, 0],
        [hitAt, 170],
      ],
    },
    (value) => ({
      opacity: value.opacity,
      transform: `translate(${value.x * unit}px, ${value.y * unit}px) rotate(${value.turn}deg) scale(${value.scale})`,
    }),
  )
}

/** 照時間表把結算金額送出來，CONFIRM 由呼叫的人自己處理 */
export const playSumMarks = (
  play: TrackPlayer,
  { motions, bursts, shots, totalStep, swap }: SumPlan,
  unit: number,
) => {
  SUM_PARTS.forEach(({ part, selector }) => {
    const motion = motions[part]
    if (!motion || part === "confirm") return
    play(selector, { ...SUM_STILL, ...motion }, (value) => ({
      opacity: value.opacity,
      transform: `translate(${value.x * unit}px, ${value.y * unit}px) rotate(${value.tilt}deg) scale(${value.scale * value.scaleX}, ${value.scale * value.scaleY})`,
    }))
  })
  bursts.forEach((burst, index) => playBurst(play, index, burst, unit))
  shots.forEach((shot, index) => playShot(play, index, shot, unit))
  if (totalStep)
    play(".sumMarks-strip", { row: totalStep }, ({ row }) => ({
      transform: `translateY(${(-100 * row) / (SUM_SHOT_COUNT + 1)}%)`,
    }))
  if (swap) {
    const last = PICK_BONUS_ROLL.length - 1
    playPickRoll(
      play,
      ".pickTable-value--bonus",
      [
        [0, PICK_ROLL_STEPS],
        [swap.at, swap.ms ? last - 1 : last, step],
        [swap.at + swap.ms + 1, last, inOut],
      ],
      PICK_BONUS_ROLL.length,
    )
  }
  if (motions.keep)
    playPickRoll(
      play,
      ".pickTable-amount--lose",
      [[0, PICK_ROLL_STEPS]],
      PICK_ROLL_STEPS + 1,
    )
}
