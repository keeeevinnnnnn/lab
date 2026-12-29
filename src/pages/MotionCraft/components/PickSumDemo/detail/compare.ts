import { formatTrack } from "../../../tracks"
import type {
  CompareAsk,
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { getPickSumTracks } from "../../PickCardDemo/playSum"
import { buildSumScene } from "../animations"
import {
  SUM_AMOUNTS,
  SUM_RESULT_AT,
  SUM_SHOT_COUNT,
  SUM_TAIL_MS,
  type SumAmount,
} from "../constants"
import { buildSumPlan, SUM_LOSE_RULE, SUM_WAYS } from "../plans"
import type { SumPlan, SumPose } from "../plans/types"
import { SUM_PARTS } from "../playMarks"
import {
  SUM_CONDITIONS,
  SUM_DEV_GUIDE,
  SUM_POSE_LAG_MS,
  SUM_WAY_OPTIONS,
} from "./constants"

/** 一個元素的每一條軌道怎麼叫 */
const POSE_LABELS: [name: keyof SumPose, label: string][] = [
  ["opacity", "不透明度"],
  ["x", "左右 px"],
  ["y", "上下 px"],
  ["scale", "大小"],
  ["scaleX", "再乘上去的寬"],
  ["scaleY", "再乘上去的高"],
  ["tilt", "歪幾度"],
]

/** 對照頁選的條件 → 哪一組金額 */
export const readSumAmount = ({ amount }: CompareAsk): SumAmount =>
  amount === "large" ? SUM_AMOUNTS.large : SUM_AMOUNTS.normal

/** 對照頁選的做法與條件 → 哪一種做法 & 完整時間表，at 是結果的字出現的時刻 */
const readPlan = (config: CompareConfig, at: number) => {
  const { value: way } =
    SUM_WAY_OPTIONS.find((item) => item.value === config.way) ??
    SUM_WAY_OPTIONS[0]
  const amount = readSumAmount(config.ask)
  return {
    way,
    amount,
    plan: buildSumPlan({ way, outcome: "win", amount, at }),
  }
}

/** 重要的時刻，照先後排 */
const getMarks = (
  { seenAt, confirmAt, doneAt }: SumPlan,
  at: number,
): CompareMark[] => {
  const marks: CompareMark[] = [
    { ms: at, label: "結果出現", side: "left" },
    { ms: seenAt, label: "看到總額", side: "left" },
    { ms: confirmAt, label: "可以按", side: "left", isMinor: true },
    { ms: doneAt, label: "站穩", side: "right" },
  ]
  return marks
    .map((mark) => ({ ...mark, ms: Math.round(mark.ms) }))
    .sort((a, b) => a.ms - b.ms)
}

/** 某一種做法在目前條件下的時間：小格的一行字、重要的時刻、多久播完、哪一刻最看得出差別 */
export const getSumTiming = (config: CompareConfig): CompareTiming => {
  const { plan } = readPlan(config, SUM_RESULT_AT)
  return {
    endMs: plan.doneAt + SUM_TAIL_MS,
    poseMs: SUM_RESULT_AT + SUM_POSE_LAG_MS,
    summary: `${Math.round(plan.seenAt - SUM_RESULT_AT)} ms 看到總額`,
    marks: getMarks(plan, SUM_RESULT_AT),
  }
}

/** 金額每一段的時間：會動的部分 & 噴開的星星 & 射出的星星 & 上面換成總額 */
export const formatSumPlan = (
  { motions, bursts, shots, totalStep, swap }: SumPlan,
  { figures }: SumAmount,
) => {
  const parts = SUM_PARTS.flatMap(({ part, label }) =>
    POSE_LABELS.flatMap(([name, text]) => {
      const keys = motions[part]?.[name]
      return keys ? formatTrack(`${label}：${text}`, keys) : []
    }),
  )
  const groups = bursts.map(({ at, x, y, count, reach, flat, ms, ring }) =>
    [
      `星星噴開：${Math.round(at)}`,
      `- 從 (${+x.toFixed(1)}, ${+y.toFixed(1)}) 往四周平均噴 ${count} 顆，${ms} 內消失`,
      `- 左右最遠 ${reach}px，上下是左右的 ${Math.round(flat * 100)}%；一顆遠一顆近，近的是八成`,
      ...(ring ? [`- 同一刻一個圈從 0.5 倍擴到 ${ring} 倍，用 360 淡掉`] : []),
    ].join("\n"),
  )
  if (shots.length && totalStep)
    groups.push(
      [
        "射向總額的星星",
        ...shots.map(
          ({ at, hitAt }, index) =>
            `- 第 ${index + 1} 顆：${Math.round(at)} 射出，${Math.round(hitAt)} 射到，金額漲到差額的 ${index + 1}/${SUM_SHOT_COUNT}`,
        ),
      ].join("\n"),
    )
  if (swap)
    groups.push(
      `上面的獎金換成總額\n- ${Math.round(swap.at)} ${swap.ms ? `起用 ${swap.ms} 往上換一格` : "直接換掉（那時候它是空的）"}，從 ${figures.bonus} 換成 ${figures.total}`,
    )
  return [...parts, ...groups]
}

/** 算式版的每一段時間 */
const formatFormula = () => {
  const { base, boost, line, total } = getPickSumTracks(0)
  return [
    ...formatTrack("算式的獎金：不透明度", base.opacity),
    ...formatTrack("算式的加碼：不透明度", boost.opacity),
    ...formatTrack("算式的加碼：大小", boost.scale),
    ...formatTrack("整串算式：上下 px", line.y),
    ...formatTrack("整串算式：大小", line.scale),
    ...formatTrack("總額：不透明度", total.opacity),
    ...formatTrack("總額：大小", total.scale),
  ]
}

/** 某一種做法的完整時間表：條件 → 重要的時刻 → 怎麼排 → 怎麼讀 → 每一段的時間 */
export const getSumDevText = (config: CompareConfig) => {
  const { way, amount, plan } = readPlan(config, 0)
  const { figures } = amount
  return [
    [
      "條件",
      `- 獎金 ${figures.bonus}，加碼 +80%，總額 ${figures.total}`,
      "- 兩張牌已經翻開落定，時刻都從結果的大字出現算起",
      "- 沒寫單位的數字都是毫秒",
    ].join("\n"),
    [
      "重要的時刻",
      ...getMarks(plan, 0).map(({ ms, label }) => `- ${ms}：${label}`),
    ].join("\n"),
    `怎麼排\n${SUM_WAYS[way].rule}`,
    ...(way === "now" ? [] : [`輸了\n${SUM_LOSE_RULE}`]),
    ...(way === "now" ? [] : [`下面的數字怎麼讀\n${SUM_DEV_GUIDE}`]),
    "每一段的時間",
    ...(plan.isFormula ? formatFormula() : []),
    ...formatSumPlan(plan, amount),
    `CONFIRM\n- 一開始是暗的、縮到 0.95 倍；${Math.round(plan.confirmAt)} 起用 180 亮回來、放回原本大小，那一刻起可以按`,
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫 */
export const buildSumCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) => {
  const { plan } = readPlan(config, SUM_RESULT_AT)
  buildSumScene({
    stage,
    plan,
    outcome: "win",
    at: SUM_RESULT_AT,
    endAt: plan.doneAt + SUM_TAIL_MS,
    track,
  })
}
