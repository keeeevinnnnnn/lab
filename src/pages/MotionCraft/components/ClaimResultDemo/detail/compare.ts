import { formatTrack } from "../../../tracks"
import type {
  CompareAsk,
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildResultScene } from "../animations"
import { RESULT_MISSIONS, RESULT_PARTS } from "../constants"
import { buildResultPlan, RESULT_WAYS, type ResultPlan } from "../plans"
import type { ResultPose, ResultScene } from "../plans/types"
import {
  RESULT_CONDITIONS,
  RESULT_LAYOUT_RULE,
  RESULT_SHARED_RULE,
  RESULT_WAY_OPTIONS,
} from "./constants"

/** 最看得出每一種變成什麼的那一刻：結果回來前多久、最早不早於哪一刻（ms） */
const POSE = { leadMs: 60, fromMs: 340 }

/** 一樣東西的每一條軌道怎麼叫 */
const POSE_LABELS: [name: keyof ResultPose, label: string][] = [
  ["opacity", "不透明度"],
  ["x", "左右位移（px）"],
  ["y", "上下位移（px）"],
  ["scale", "大小"],
  ["scaleX", "寬再乘多少"],
  ["scaleY", "高再乘多少"],
  ["tilt", "歪幾度"],
  ["flip", "上下翻了幾個半圈"],
]

/** 對照頁選的金額 → 哪一張任務卡 */
export const readResultMission = ({ amount }: CompareAsk) =>
  amount === "large" ? RESULT_MISSIONS.large : RESULT_MISSIONS.small

/** 對照頁選的做法與條件 → 哪一種做法 & 有沒有領到 & 完整時間表 */
const readPlan = (config: CompareConfig) => {
  const { value: way } =
    RESULT_WAY_OPTIONS.find((item) => item.value === config.way) ??
    RESULT_WAY_OPTIONS[0]
  const replyMs = Number(config.ask.reply)
  const amount = readResultMission(config.ask).reward
  const isClaimed = config.ask.result !== "failed"
  const plan = buildResultPlan(way, { replyMs, amount, isClaimed })
  return { way, isClaimed, plan }
}

/** 重要的時刻，照先後排 */
const getMarks = (
  { goAt, readAt, doneAt, closeAt }: ResultPlan,
  isClaimed: boolean,
): CompareMark[] => [
  { ms: goAt, label: "接上結果", side: "left" },
  { ms: readAt, label: isClaimed ? "看到金額" : "跳提示", side: "right" },
  { ms: doneAt, label: isClaimed ? "站穩" : "可以再按", side: "right" },
  ...(closeAt === undefined
    ? []
    : [{ ms: closeAt, label: "點一下收掉", side: "right" as const }]),
]

/** 某一種做法在目前條件下的時間：小格的一行字、重要的時刻、多久播完、哪一刻最看得出差別 */
export const getResultTiming = (config: CompareConfig): CompareTiming => {
  const { plan, isClaimed } = readPlan(config)
  return {
    endMs: plan.endAt,
    poseMs: Math.max(plan.goAt - POSE.leadMs, POSE.fromMs),
    summary: isClaimed
      ? `${plan.readAt} ms 看到金額`
      : `${plan.doneAt} ms 可以再按`,
    marks: getMarks(plan, isClaimed),
  }
}

/** 每一樣東西的每一條軌道 → 給開發看的文字 */
const formatScene = (scene: ResultScene) =>
  RESULT_PARTS.flatMap(({ part, label }) =>
    POSE_LABELS.flatMap(([name, text]) =>
      formatTrack(`${label}：${text}`, scene[part]?.[name] ?? []),
    ),
  )

/** 某一種做法的完整時間表 */
export const getResultDevText = (config: CompareConfig) => {
  const { way, plan, isClaimed } = readPlan(config)
  const { rules, getGoAt } = RESULT_WAYS[way]
  const conditions = RESULT_CONDITIONS.map(({ key, label, options }) => {
    const option = options.find((item) => item.value === config.ask[key])
    return `- ${label}：${option?.label}`
  })
  return [
    [
      "條件",
      ...conditions,
      "- 時刻都從按下領取算起，沒寫單位的數字都是毫秒",
      "- 領到與沒領到要各複製一次",
    ].join("\n"),
    [
      "重要的時刻",
      ...getMarks(plan, isClaimed).map(({ ms, label }) => `- ${ms}：${label}`),
    ].join("\n"),
    `等結果的時候（時刻從按下領取算起）\n- 結果再快，也要等到 ${getGoAt(0)} 才接下去；之後任何時候回來都從當下的樣子接著走，不用等一輪跑完\n${rules.wait}`,
    `領到（時刻從接上結果算起）\n${rules.open}`,
    `沒領到（時刻從接上結果算起）\n${rules.fail}`,
    `每一種都一樣\n${RESULT_SHARED_RULE}`,
    `畫面怎麼擺（px 都是手機寬 390 時的數字）\n${RESULT_LAYOUT_RULE}`,
    "每一段的時間",
    ...formatScene(plan.scene),
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫 */
export const buildResultCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) => {
  const { scene, endAt } = readPlan(config).plan
  buildResultScene({ stage, scene, endAt, track })
}
