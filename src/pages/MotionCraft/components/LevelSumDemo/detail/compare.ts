import { LIFT_RULE } from "../../ClaimAllDemo/detail/plans/lift"
import { RUN_RULE } from "../../ClaimAllDemo/detail/plans/run"
import { CLAIM_ALL_SHARED_RULE } from "../../ClaimAllDemo/detail/plans/shared"
import {
  STACK_SPLIT_RULE,
  STACK_WAIT,
} from "../../ClaimAllDemo/detail/plans/stack"
import { FLIGHT_RUSH } from "../../ClaimCoinDemo/detail/flights/dash"
import { formatLanding } from "../../ClaimCoinDemo/landing"
import type {
  CompareAsk,
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildLevelScene } from "../animations"
import { getLevelShares, LEVEL_CASES, LEVEL_REPLY_MS } from "../constants"
import {
  buildLevelPlan,
  getLevelBeats,
  groupLevels,
  LEVEL_GAP,
  LEVEL_LIMIT_MS,
} from "../plan"
import { LEVEL_WAY_OPTIONS, LEVEL_WAY_RULES } from "./constants"
import { formatThousand } from "@/utils/tool"
import { sum } from "lodash"

/** 領到後多久，最看得出每一種的差別（ms） */
const POSE_LAG_MS = 700

/** 目前選的條件 → 領到哪幾關 */
export const getLevels = ({ count }: CompareAsk) =>
  (LEVEL_CASES.find((item) => item.value === count) ?? LEVEL_CASES[0]).levels

/** 目前選的做法與條件 → 完整時間表 */
const readPlan = (config: CompareConfig) => {
  const { value: way } =
    LEVEL_WAY_OPTIONS.find((item) => item.value === config.way) ??
    LEVEL_WAY_OPTIONS[0]
  const levels = getLevels(config.ask)
  const shares = getLevelShares(levels)
  const plan = buildLevelPlan(way, {
    replyMs: LEVEL_REPLY_MS,
    shares,
    isClaimed: true,
  })
  return { way, levels, shares, plan }
}

/** 某一種做法在目前條件下的時間 */
export const getLevelTiming = (config: CompareConfig): CompareTiming => {
  const { plan } = readPlan(config)
  const { goAt, readAt = goAt, wonAt, closeAt, creditAt = closeAt } = plan
  const lasts = wonAt - goAt
  /** 只有 1 關沒有東西要加 */
  const added: CompareMark[] =
    readAt > goAt
      ? [{ ms: Math.round(readAt), label: "加完", side: "left" }]
      : []
  return {
    endMs: plan.endAt,
    poseMs: goAt + POSE_LAG_MS,
    summary: `領到後 ${(lasts / 1000).toFixed(1)} 秒播完`,
    warning:
      lasts > LEVEL_LIMIT_MS
        ? `超過 ${LEVEL_LIMIT_MS / 1000} 秒的上限`
        : undefined,
    marks: [
      { ms: goAt, label: "領到", side: "right" },
      ...added,
      { ms: Math.round(wonAt), label: "播完", side: "right" },
      { ms: Math.round(closeAt), label: "關窗", side: "right" },
      { ms: Math.round(creditAt), label: "看板加完", side: "right" },
    ],
  }
}

/** 某一種做法的完整時間表，給開發看 */
export const getLevelDevText = (config: CompareConfig) => {
  const { way, levels, shares, plan } = readPlan(config)
  const groups = groupLevels(way, levels)
  const sums = groupLevels(way, shares)
  const beats = getLevelBeats(groups.length).map((ms, index) => {
    const name = groups[index].map((level) => `Lv.${level}`)
    const label = name.length > 1 ? `${name[0]}～${name.at(-1)}` : name[0]
    const total = formatThousand(sum(sums.slice(0, index + 1).flat()), 0)
    return `- ${Math.round(ms)}：加上 ${label}，金額 ₱${total}`
  })
  const { fast, slow, fade, beforeLast, last } = LEVEL_GAP
  return [
    `一次領 ${levels.length} 關，沒寫單位的數字都是毫秒，從領到算起`,
    ["每一拍", ...beats].join("\n"),
    `YOU HAVE WON! 完整出現：${Math.round(plan.wonAt - plan.goAt)}`,
    `每一拍隔多久
- 3 關以內：第 2 關在 350，之後每關 190
- 4 關以上：第 2 關在 350；第 n 關（n 從 3 起）跟前一關隔 ${fast} + ${slow} × e^(−(n − 2) ÷ ${fade})，倒數第二關多 ${beforeLast}、最後一關多 ${last}
- 算出來超過 ${LEVEL_LIMIT_MS} 就把 350 之後的整段等比縮短
- 只有 1 關：一開始就是總額，不放標籤`,
    `等級標籤\n${LEVEL_WAY_RULES[way]}
- 位置在 YOU HAVE WON! 那裡，加完換成 YOU HAVE WON!
- 只放有領到的關卡，照等級由小到大`,
    `金額怎麼往上加\n${RUN_RULE}\n${STACK_SPLIT_RULE}`,
    `還沒回來的時候\n${STACK_WAIT}`,
    `關窗\n${LIFT_RULE}`,
    ...formatLanding(FLIGHT_RUSH.hit),
    `其他\n${CLAIM_ALL_SHARED_RULE}`,
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫 */
export const buildLevelCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) => buildLevelScene(readPlan(config).plan, stage, track)
