import { formatTrack } from "../../../tracks"
import type {
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildPickConfirm, buildPickReveal } from "../animations"
import { PICK_REPLIES, type PickAsk } from "../constants"
import type { PickPlan } from "../plans/types"
import { getPickResultTracks } from "../playResult"
import { PICK_ROLL_MS } from "../playRoll"
import {
  PICK_CONDITIONS,
  PICK_DEV_TRACKS,
  PICK_POSE_LAG_MS,
  PICK_WAY_OPTIONS,
} from "./constants"
import { PICK_WAY_PLANS } from "./plans"
import { sortBy } from "lodash"

/** 對照頁選的做法與條件 → 哪一種做法 & 這一次怎麼回 & 完整時間表 */
const readPlan = (config: CompareConfig) => {
  const { value: way } =
    PICK_WAY_OPTIONS.find((item) => item.value === config.way) ??
    PICK_WAY_OPTIONS[0]
  const { value: result } =
    PICK_REPLIES.find((item) => item.value === config.ask.result) ??
    PICK_REPLIES[0]
  const ask: PickAsk = { replyMs: Number(config.ask.reply), result }
  return { way, ask, plan: PICK_WAY_PLANS[way].build(ask) }
}

/** 重要的時刻，照先後排 */
const getMarks = (
  { seenAt, resultAt }: PickPlan,
  { replyMs }: PickAsk,
): CompareMark[] => {
  const marks: CompareMark[] = [
    { ms: replyMs, label: "結果回來", side: "left" },
  ]
  if (seenAt === undefined)
    marks.push({ ms: Math.round(resultAt), label: "關窗", side: "right" })
  else
    marks.push(
      { ms: Math.round(seenAt), label: "看到輸贏", side: "right" },
      {
        ms: Math.round(resultAt),
        label: "出現結果",
        side: "right",
        isMinor: true,
      },
    )
  return sortBy(marks, "ms")
}

/** 某一種做法在目前條件下的時間：小格的一行字、重要的時刻、多久播完、哪一刻最看得出差別 */
export const getPickTiming = (config: CompareConfig): CompareTiming => {
  const { plan, ask } = readPlan(config)
  const { seenAt, resultAt, endAt } = plan
  return {
    endMs: endAt,
    poseMs: Math.round(seenAt ?? resultAt) + PICK_POSE_LAG_MS,
    summary:
      seenAt === undefined
        ? `${Math.round(resultAt)} ms 關窗`
        : `${Math.round(seenAt)} ms 看到輸贏`,
    marks: getMarks(plan, ask),
  }
}

/** 結果怎麼出現，或沒領到怎麼關窗 */
const formatResult = (
  { finish, resultAt, confirmAt, toastAt }: PickPlan,
  { result }: PickAsk,
) => {
  if (result === "failed")
    return [
      `關窗\n- ${Math.round(resultAt)} 開始，窗縮小淡掉\n- ${Math.round(toastAt)} 出現提示`,
    ]
  const { base, textOpacity, textScale, textY, amountAt, bonusScale } =
    getPickResultTracks(resultAt, result, finish)
  return [
    ...formatTrack("結果的底圖（不透明度）", base),
    ...formatTrack("結果的字（不透明度）", textOpacity),
    ...formatTrack("結果的字（大小）", textScale),
    ...formatTrack("結果的字（上下位移 px，寬 390 時）", textY),
    `結果的金額\n- ${Math.round(amountAt)} 開始從 0 跑，跑 ${PICK_ROLL_MS}`,
    ...formatTrack("上面的獎金換成總額時（大小）", bonusScale),
    `CONFIRM\n- ${Math.round(confirmAt)} 起可以再按一次關窗`,
  ]
}

/** 某一種做法的完整時間表 */
export const getPickDevText = (config: CompareConfig) => {
  const { way, plan, ask } = readPlan(config)
  const { wait, shared } = PICK_WAY_PLANS[way]
  const resultLabel = PICK_CONDITIONS[1].options.find(
    (item) => item.value === ask.result,
  )?.label
  const marks = getMarks(plan, ask).map(({ ms, label }) => `- ${ms}：${label}`)
  return [
    `條件\n- 後端 ${ask.replyMs} ms 回，${resultLabel}；其他結果要換條件再複製一次\n- 自己選的是左邊那張，對手是右邊那張`,
    ["重要的時刻（ms，從按下 CONFIRM 算起）", ...marks].join("\n"),
    ...PICK_DEV_TRACKS.flatMap(({ key, label }) =>
      formatTrack(`自己選的那張：${label}`, plan.mine[key]),
    ),
    ...PICK_DEV_TRACKS.flatMap(({ key, label }) =>
      formatTrack(`對手那張：${label}`, plan.other[key]),
    ),
    ...formatTrack("兩張牌一起放大", plan.zoom),
    ...formatTrack("牌以外的地方壓暗（黑色的不透明度）", plan.dark),
    ...formatTrack("整個窗上下震（px，寬 390 時）", plan.shake),
    ...formatTrack("補的那行字（不透明度）", plan.late),
    ...formatTrack("CONFIRM 變暗（0 是原本，1 是全暗）", plan.confirmOff),
    ...formatResult(plan, ask),
    `結果還沒回來（不管多久都照這個走）\n${wait}`,
    ...(shared ? [`每一種新做法都一樣\n${shared}`] : []),
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫 */
export const buildPickCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) => {
  const { plan, ask } = readPlan(config)
  buildPickReveal(plan, ask.result)(stage, track)
  buildPickConfirm(plan)(stage, track)
}
