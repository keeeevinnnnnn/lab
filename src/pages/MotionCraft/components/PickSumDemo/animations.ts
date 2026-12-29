import {
  createTrackPlayer,
  TRACK_EASE,
  type TrackKey,
  type TrackPlayer,
} from "../../tracks"
import { buildPickReveal } from "../PickCardDemo/animations"
import { PICK_BONUS_ROLL, PICK_ROLL_STEPS } from "../PickCardDemo/constants"
import { buildSlam } from "../PickCardDemo/detail/plans/slam"
import type { PickCardMotion, PickPlan } from "../PickCardDemo/plans/types"
import { getPickUnit, playPickRoll } from "../PickCardDemo/playRoll"
import { SUM_SHOT_COUNT, type SumOutcome } from "./constants"
import type {
  SumBurst,
  SumPart,
  SumPlan,
  SumPose,
  SumShot,
} from "./plans/types"
import { mapValues, range } from "lodash"

const { out, inOut, backOut, quadIn, step } = TRACK_EASE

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
const STILL: Record<keyof SumPose, TrackKey[]> = {
  opacity: [[0, 1]],
  x: [[0, 0]],
  y: [[0, 0]],
  scale: [[0, 1]],
  scaleX: [[0, 1]],
  scaleY: [[0, 1]],
  tilt: [[0, 0]],
}

/** 等結果時 CONFIRM 縮著、暗著；可以按了用多久亮回來（ms） */
const CONFIRM_ON = { scale: 0.95, ms: 180 }

/** 一條軌道只留最後的樣子 */
const settle = (keys: TrackKey[]): TrackKey[] => [[0, keys[keys.length - 1][1]]]

/** 兩張牌已經落定、分出輸贏的樣子 */
const buildSettledCards = (
  plan: SumPlan,
  { at, endAt, outcome }: { at: number; endAt: number; outcome: SumOutcome },
): PickPlan => {
  const slam = buildSlam({ replyMs: 0, result: outcome })
  const settleCard = (card: PickCardMotion) => mapValues(card, settle)
  return {
    ...slam,
    mine: settleCard(slam.mine),
    other: settleCard(slam.other),
    zoom: settle(slam.zoom),
    dark: settle(slam.dark),
    shake: settle(slam.shake),
    late: settle(slam.late),
    finish: plan.isFormula ? "sum" : "text",
    resultAt: at,
    endAt,
  }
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

type SumSceneOptions = {
  /** 畫面的根元素 */
  stage: HTMLElement
  plan: SumPlan
  outcome: SumOutcome
  /** 結果的字出現的時刻、全部播完（ms） */
  at: number
  endAt: number
  /** 登記動畫 */
  track: (animation: Animation) => void
}

/** 牌已經落定 → 出現結果的字 → 照時間表把金額送出來 → CONFIRM 亮回來 */
export const buildSumScene = ({
  stage,
  plan,
  outcome,
  at,
  endAt,
  track,
}: SumSceneOptions) => {
  const { motions, bursts, shots, totalStep, swap, confirmAt } = plan
  const unit = getPickUnit(stage)
  const play = createTrackPlayer({ stage, endAt, track })
  buildPickReveal(buildSettledCards(plan, { at, endAt, outcome }), outcome)(
    stage,
    track,
  )
  SUM_PARTS.forEach(({ part, selector }) => {
    const motion = motions[part]
    if (!motion || part === "confirm") return
    play(selector, { ...STILL, ...motion }, (value) => ({
      opacity: value.opacity,
      transform: `translate(${value.x * unit}px, ${value.y * unit}px) rotate(${value.tilt}deg) scale(${value.scale * value.scaleX}, ${value.scale * value.scaleY})`,
    }))
  })
  play(
    ".pickTable-confirmWrap",
    {
      y: motions.confirm?.y ?? STILL.y,
      scale: [
        [confirmAt, CONFIRM_ON.scale],
        [confirmAt + CONFIRM_ON.ms, 1, backOut],
      ],
    },
    ({ y, scale }) => ({
      transform: `translateY(${y * unit}px) scale(${scale})`,
    }),
  )
  play(
    ".pickTable-confirmOff",
    {
      opacity: [
        [confirmAt, 1],
        [confirmAt + CONFIRM_ON.ms, 0],
      ],
    },
    (value) => value,
  )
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
