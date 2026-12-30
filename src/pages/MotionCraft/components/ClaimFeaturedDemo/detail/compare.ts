import { formatTrack } from "../../../tracks"
import { getClaimRewards } from "../../ClaimBankDemo/constants"
import type { ResultPose, ResultScene } from "../../ClaimResultDemo/plans/types"
import type {
  CompareAsk,
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildFeaturedScene, buildFeaturedWindow } from "../animations"
import { FEATURED_COUNTS, FEATURED_PARTS } from "../constants"
import {
  buildFeaturedPlan,
  FEATURED_WAYS,
  type FeaturedPlan,
  type FeaturedWay,
} from "../plans"
import type { FeaturedWayPlan } from "../plans/types"
import {
  FEATURED_CONDITIONS,
  FEATURED_LAYOUT_RULE,
  FEATURED_SHARED_RULE,
  FEATURED_WAY_OPTIONS,
} from "./constants"

/** 最看得出每一種怎麼等的那一刻：結果回來前多久、最早不早於哪一刻（ms） */
const POSE = { leadMs: 60, fromMs: 340 }

/** 一樣東西的每一條軌道怎麼叫 */
const POSE_LABELS: [name: keyof ResultPose, label: string][] = [
  ["opacity", "不透明度"],
  ["x", "左右位移（px）"],
  ["y", "上下位移（px）"],
  ["scale", "大小"],
  ["scaleX", "寬再乘多少"],
  ["scaleY", "高再乘多少"],
  ["flip", "上下翻了幾個半圈"],
]

/** 對照頁選的關數 → 每一關各領多少 */
export const readFeaturedRewards = ({ count }: CompareAsk) =>
  getClaimRewards(
    (FEATURED_COUNTS.find(({ value }) => value === count) ?? FEATURED_COUNTS[0])
      .levels,
  )

/** 網址上的做法 → 哪一種做法，對不到就是第一種 */
export const readFeaturedWay = (way: string): FeaturedWay =>
  (
    FEATURED_WAY_OPTIONS.find(({ value }) => value === way) ??
    FEATURED_WAY_OPTIONS[0]
  ).value

/** 對照頁選的做法與條件 → 哪一種做法 & 有沒有領到 & 完整時間表 */
const readPlan = ({ way: name, ask }: CompareConfig) => {
  const way = readFeaturedWay(name)
  const isClaimed = ask.result !== "failed"
  const plan = buildFeaturedPlan(way, {
    replyMs: Number(ask.reply),
    isClaimed,
    rewards: readFeaturedRewards(ask),
  })
  return { way, isClaimed, plan }
}

/** 重要的時刻，照先後排 */
const getMarks = ({
  goAt,
  readAt,
  readyAt,
  totalAt,
}: FeaturedPlan): CompareMark[] =>
  totalAt === undefined
    ? [
        { ms: goAt, label: "接上結果", side: "left" },
        { ms: readAt, label: "跳提示", side: "right", isMinor: true },
        { ms: readyAt, label: "可以再按", side: "right" },
      ]
    : [
        { ms: goAt, label: "接上結果", side: "left" },
        { ms: readyAt, label: "可以確認", side: "right", isMinor: true },
        { ms: readAt, label: "第一關入帳", side: "right" },
        ...(totalAt > readAt
          ? [{ ms: totalAt, label: "加成總額", side: "right" as const }]
          : []),
      ]

/** 某一種做法在目前條件下的時間：小格的一行字、重要的時刻、多久播完、哪一刻最看得出差別 */
export const getFeaturedTiming = (config: CompareConfig): CompareTiming => {
  const { plan, isClaimed } = readPlan(config)
  return {
    endMs: plan.endAt,
    poseMs: Math.max(plan.goAt - POSE.leadMs, POSE.fromMs),
    summary: isClaimed
      ? `${plan.readAt} ms 第一關入帳`
      : `${plan.readyAt} ms 可以再按`,
    marks: getMarks(plan),
  }
}

/** 每一樣東西的每一條軌道 → 給開發看的文字 */
const formatScene = (scene: ResultScene) =>
  FEATURED_PARTS.flatMap(({ part, label }) =>
    POSE_LABELS.flatMap(([name, text]) =>
      formatTrack(`${label}：${text}`, scene[part]?.[name] ?? []),
    ),
  )

/** 結果立刻回來時，最早哪一刻接下去 → 給開發看的一句話 */
const formatSoonest = ({ getGoAt }: FeaturedWayPlan) => {
  const [claimedAt, failedAt] = [getGoAt(0, true), getGoAt(0, false)]
  if (!claimedAt && !failedAt) return "結果一回來就接下去，不用多等"
  if (claimedAt === failedAt) return `結果再快，也要等到 ${claimedAt} 才接下去`
  return `結果再快，領到也要等到 ${claimedAt}、沒領到要等到 ${failedAt} 才接下去`
}

/** 某一種做法的完整時間表 */
export const getFeaturedDevText = (config: CompareConfig) => {
  const { way, plan } = readPlan(config)
  const { rules } = FEATURED_WAYS[way]
  const conditions = FEATURED_CONDITIONS.map(({ key, label, options }) => {
    const option = options.find((item) => item.value === config.ask[key])
    return `- ${label}：${option?.label}`
  })
  return [
    [
      "條件",
      ...conditions,
      "- 時刻都從按下領取全部算起，沒寫單位的數字都是毫秒",
      "- 領到與沒領到要各複製一次",
      "- 一鍵領取的窗自己的時間表不列在這裡，不用改",
    ].join("\n"),
    [
      "重要的時刻",
      ...getMarks(plan).map(({ ms, label }) => `- ${ms}：${label}`),
    ].join("\n"),
    `等結果的時候（時刻從按下領取全部算起）\n- ${formatSoonest(FEATURED_WAYS[way])}；之後任何時候回來都從當下的樣子接著走，不用等一輪跑完\n${rules.wait}`,
    `領到（時刻從接上結果算起）\n${rules.open}`,
    `沒領到（時刻從接上結果算起）\n${rules.fail}`,
    `每一種都一樣\n${FEATURED_SHARED_RULE}`,
    `畫面怎麼擺（px 都是手機寬 390 時的數字）\n${FEATURED_LAYOUT_RULE}`,
    "每一段的時間",
    ...formatScene(plan.scene),
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫 */
export const buildFeaturedCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) => {
  const { scene, claim, goAt, endAt } = readPlan(config).plan
  buildFeaturedScene({ stage, scene, endAt, track })
  if (claim) buildFeaturedWindow({ stage, claim, openAt: goAt, endAt, track })
}
