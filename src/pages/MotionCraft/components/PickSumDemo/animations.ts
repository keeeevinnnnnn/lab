import { createTrackPlayer, TRACK_EASE, type TrackKey } from "../../tracks"
import { buildPickReveal } from "../PickCardDemo/animations"
import { buildSlam } from "../PickCardDemo/detail/plans/slam"
import type { PickCardMotion, PickPlan } from "../PickCardDemo/plans/types"
import { getPickUnit } from "../PickCardDemo/playRoll"
import type { SumOutcome } from "./constants"
import type { SumPlan } from "./plans/types"
import { playSumMarks, SUM_STILL } from "./playMarks"
import { mapValues } from "lodash"

const { backOut } = TRACK_EASE

/** 等結果時 CONFIRM 縮著、暗著；可以按了用多久亮回來（ms） */
const CONFIRM_ON = { scale: 0.95, ms: 180 }

/** 一條軌道只留最後的樣子 */
const settle = (keys: TrackKey[]): TrackKey[] => [[0, keys[keys.length - 1][1]]]

/** 兩張牌已經落定、分出輸贏的樣子 */
const buildSettledCards = (
  { isFormula }: SumPlan,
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
    finish: isFormula ? "sum" : "text",
    sum: undefined,
    resultAt: at,
    endAt,
  }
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
  const { motions, confirmAt } = plan
  const unit = getPickUnit(stage)
  const play = createTrackPlayer({ stage, endAt, track })
  buildPickReveal(buildSettledCards(plan, { at, endAt, outcome }), outcome)(
    stage,
    track,
  )
  playSumMarks(play, plan, unit)
  play(
    ".pickTable-confirmWrap",
    {
      y: motions.confirm?.y ?? SUM_STILL.y,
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
}
