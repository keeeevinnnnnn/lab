import { formatTrack, TRACK_EASE } from "../../../tracks"
import type {
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildPickConfirm, buildPickReveal } from "../animations"
import {
  formatPickAmount,
  PICK_REPLIES,
  PICK_REWARDS,
  type PickAsk,
} from "../constants"
import type { PickPlan } from "../plans/types"
import { getPickResultTracks } from "../playResult"
import { PICK_ROLL_MS } from "../playRoll"
import { getPickNudgeKeys, getPickSumTracks } from "../playSum"
import {
  PICK_CONDITIONS,
  PICK_DEV_GUIDE,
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

/** 結算金額的完整時間：贏了是算式與總額，輸了是原本的獎金 */
const formatSum = (at: number, result: "win" | "lose") => {
  const tracks = getPickSumTracks(at)
  const nudge = getPickNudgeKeys(at, result)
  if (result === "lose")
    return [
      ...formatTrack("獎金（米白字，不透明度）", tracks.keep.opacity),
      ...formatTrack("獎金（上下位移 px，寬 390 時）", tracks.keep.y),
      ...formatTrack("上面的獎金脹一下（大小）", nudge),
      ...formatTrack("上面的加碼變暗（不透明度）", tracks.boostOff),
    ]
  return [
    ...formatTrack("牌腳的暗影（不透明度）", tracks.shade.opacity),
    ...formatTrack("牌腳的暗影（大小）", tracks.shade.scale),
    ...formatTrack("算式的獎金（米白字，不透明度）", tracks.base.opacity),
    ...formatTrack("算式的獎金（上下位移 px，寬 390 時）", tracks.base.y),
    ...formatTrack("算式的加碼（金字，不透明度）", tracks.boost.opacity),
    ...formatTrack("算式的加碼（大小）", tracks.boost.scale),
    ...formatTrack("上面的加碼脹一下（大小）", nudge),
    ...formatTrack("整串算式讓位（上下位移 px，寬 390 時）", tracks.line.y),
    ...formatTrack("整串算式讓位（大小）", tracks.line.scale),
    ...formatTrack("總額（金字，不透明度）", tracks.total.opacity),
    ...formatTrack("總額（大小）", tracks.total.scale),
    ...formatTrack("總額背後的亮光（不透明度）", tracks.shine.opacity),
    ...formatTrack("總額背後的亮光（大小）", tracks.shine.scale),
    `上面的獎金換成總額\n- ${Math.round(tracks.swapAt)} 起用 ${tracks.swapMs} 往上換一格，從 ${formatPickAmount(PICK_REWARDS.lose)} 換成 ${formatPickAmount(PICK_REWARDS.win)}（${TRACK_EASE.inOut.text}）`,
  ]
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
  const tracks = getPickResultTracks(resultAt, result, finish)
  return [
    ...formatTrack("結果的底圖（不透明度）", tracks.base),
    ...formatTrack("結果的字（不透明度）", tracks.textOpacity),
    ...formatTrack("結果的字（大小）", tracks.textScale),
    ...formatTrack("結果的字（上下位移 px，寬 390 時）", tracks.textY),
    ...(finish === "sum"
      ? formatSum(resultAt, result)
      : [
          `結果的金額（${result === "win" ? "黃字" : "青字"}）\n- ${Math.round(tracks.amountAt)} 起用 ${PICK_ROLL_MS} 從 0 跑到 ${formatPickAmount(PICK_REWARDS[result])}，先快後慢（${TRACK_EASE.quadOut.text}）`,
          ...formatTrack("結果的金額（不透明度）", tracks.amountOpacity),
          ...formatTrack("結果的金額（大小）", tracks.amountScale),
          ...formatTrack(
            "結果的金額（上下位移 px，寬 390 時）",
            tracks.amountY,
          ),
        ]),
    ...formatTrack("上面的獎金換成總額時（大小）", tracks.bonusScale),
    `CONFIRM\n- ${Math.round(confirmAt)} 起可以再按一次關窗`,
  ]
}

/** 某一種做法的完整時間表 */
export const getPickDevText = (config: CompareConfig) => {
  const { way, plan, ask } = readPlan(config)
  const { wait, shared } = PICK_WAY_PLANS[way]
  const conditions = PICK_CONDITIONS.map(({ key, label, options }) => {
    const option = options.find((item) => item.value === config.ask[key])
    return `- ${label}：${option?.label}`
  })
  return [
    [
      "條件",
      ...conditions,
      "- 自己選的是左邊那張，對手是右邊那張",
      "- 時刻都從按下 CONFIRM 算起，沒寫單位的數字都是毫秒",
      "- 最後「每一段的時間」只對這組條件；贏了、輸了、沒領到的時間不一樣，要各複製一次",
    ].join("\n"),
    [
      "重要的時刻",
      ...getMarks(plan, ask).map(({ ms, label }) => `- ${ms}：${label}`),
    ].join("\n"),
    `怎麼排（結果多久才回來都照這個走）\n${wait}`,
    ...(shared ? [`每一種新做法都一樣\n${shared}`] : []),
    `下面的數字怎麼讀\n${PICK_DEV_GUIDE}`,
    "每一段的時間",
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
