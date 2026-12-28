import type {
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { formatLanding } from "../landing"
import { buildClaimScene } from "./animations"
import {
  CLAIM_DEV_CLAIMED_TRACKS,
  CLAIM_DEV_RULES,
  CLAIM_DEV_TRACKS,
  CLAIM_FAILED,
  CLAIM_MIN_MS,
  CLAIM_WAY_OPTIONS,
} from "./constants"
import { readClaimFaces } from "./faces"
import { FLIGHT_RUSH } from "./flights/dash"
import { buildClaimPlan, CLAIM_WAY_WAITS, type ClaimPlan } from "./plans"
import type { ClaimAsk, ClaimKey } from "./tracks"
import { sortBy } from "lodash"

/** 對照頁選的做法與條件 → 哪一種做法 & 這一次怎麼回 & 完整時間表 */
const readPlan = (config: CompareConfig) => {
  const { ask } = config
  const { value: way } =
    CLAIM_WAY_OPTIONS.find((item) => item.value === config.way) ??
    CLAIM_WAY_OPTIONS[0]
  const claimAsk: ClaimAsk = {
    replyMs: Number(ask.reply),
    isClaimed: ask.result !== CLAIM_FAILED,
  }
  return { way, ask: claimAsk, plan: buildClaimPlan(way, claimAsk) }
}

/** 重要的時刻，照先後排 */
const getMarks = (plan: ClaimPlan, ask: ClaimAsk): CompareMark[] => {
  const reply: CompareMark = {
    ms: ask.replyMs,
    label: "結果回來",
    side: "left",
  }
  const leaveAt = Math.round(plan.leaveAt)
  const doneAt = Math.round(plan.doneAt)
  if (!ask.isClaimed)
    return [
      reply,
      { ms: leaveAt, label: "打開", side: "right" },
      { ms: doneAt, label: "變回按鈕", side: "right" },
    ]
  const coinAt = readClaimFaces(plan, ask).findIndex((face) => face.isCoin)
  const marks: CompareMark[] = [
    reply,
    { ms: coinAt, label: "翻成金幣", side: "right", isMinor: true },
    { ms: leaveAt, label: "飛走", side: "right" },
    { ms: doneAt, label: "入帳", side: "right" },
  ]
  return sortBy(marks, "ms")
}

/** 某一種做法在目前條件下的時間：小格的一行字、重要的時刻、多久播完、哪一刻最看得出差別 */
export const getClaimTiming = (config: CompareConfig): CompareTiming => {
  const { plan, ask } = readPlan(config)
  const leaveAt = Math.round(plan.leaveAt)
  return {
    endMs: plan.endAt,
    poseMs: leaveAt,
    summary: ask.isClaimed
      ? `${leaveAt} ms 飛走`
      : `${Math.round(plan.doneAt)} ms 變回按鈕`,
    warning: leaveAt < CLAIM_MIN_MS ? `不到 ${CLAIM_MIN_MS} ms` : undefined,
    marks: getMarks(plan, ask),
  }
}

/** 一條軌道寫成一段文字：名稱 → 一行一段「起～訖：從多少到多少（曲線）」；整條沒在動就不寫 */
const formatTrack = ({ label, keys }: { label: string; keys: ClaimKey[] }) => {
  const lines = keys.flatMap(([to, value, ease], index) => {
    if (!index) return []
    const [from, before] = keys[index - 1]
    if (to <= from || value === before) return []
    const range = `${Math.round(from)}～${Math.round(to)}`
    const change = `${+before.toFixed(2)} → ${+value.toFixed(2)}`
    return [`- ${range}：${change}（${ease?.text ?? "等速"}）`]
  })
  return lines.length ? [[label, ...lines].join("\n")] : []
}

/** 某一種做法的完整時間表：條件 → 重要的時刻 → 每一條軌道 → 已領取的按鈕 → 結果還沒回來 → 八種都一樣的 */
export const getClaimDevText = (config: CompareConfig) => {
  const { way, plan, ask } = readPlan(config)
  const { claimed } = plan
  const marks = getMarks(plan, ask).map(({ ms, label }) => `- ${ms}：${label}`)
  return [
    `條件\n- 後端 ${ask.replyMs} ms 回，${ask.isClaimed ? "領到" : "沒領到"}`,
    ["重要的時刻（ms，從放開手指算起）", ...marks].join("\n"),
    ...CLAIM_DEV_TRACKS.flatMap(({ key, label }) =>
      formatTrack({ label, keys: plan[key] }),
    ),
    ...(claimed
      ? [
          `已領取的按鈕\n- ${Math.round(claimed.showAt)}：在原位出現，還是一顆圓`,
          ...CLAIM_DEV_CLAIMED_TRACKS.flatMap(({ key, label }) =>
            formatTrack({ label, keys: claimed[key] }),
          ),
        ]
      : []),
    ...(plan.hit
      ? [`飛進看板的規則\n${FLIGHT_RUSH.rule}`, ...formatLanding(plan.hit)]
      : []),
    `結果還沒回來（不管多久都照這個走）\n${CLAIM_WAY_WAITS[way]}`,
    CLAIM_DEV_RULES,
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫 */
export const buildClaimCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) =>
  buildClaimScene({ stage, track, ...readPlan(config) })
