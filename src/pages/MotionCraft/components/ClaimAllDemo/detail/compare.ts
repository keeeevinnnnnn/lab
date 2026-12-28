import { formatTrack, type TrackKey } from "../../../tracks"
import type {
  CompareAsk,
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildClaimAllScene } from "../animations"
import {
  CLAIM_ALL_PUSH_ROW,
  CLAIM_ALL_SHARES,
  type ClaimAllAsk,
  getClaimAllChars,
} from "../constants"
import type { ClaimAllMotion, ClaimAllPlan } from "../plans/types"
import {
  CLAIM_ALL_CONDITIONS,
  CLAIM_ALL_DEV_PARTS,
  CLAIM_ALL_DEV_TRACKS,
  CLAIM_ALL_LAYOUT_RULE,
  CLAIM_ALL_WAY_OPTIONS,
} from "./constants"
import { CLAIM_ALL_WAY_PLANS } from "./plans"
import { formatThousand } from "@/utils/tool"
import { sortBy, sum } from "lodash"

/** 按下 CONFIRM 或跳提示之後多久，最看得出每一種的差別（ms） */
const POSE_LAG = { claimed: 240, failed: 100 }

/** 選了哪種金額 → 三張任務卡各領多少 */
export const getClaimAllShares = ({ amount }: CompareAsk) =>
  amount === "large" ? CLAIM_ALL_SHARES.large : CLAIM_ALL_SHARES.small

/** 對照頁選的做法與條件 → 哪一種做法 & 這一次怎麼回 & 完整時間表 */
const readPlan = (config: CompareConfig) => {
  const { value: way } =
    CLAIM_ALL_WAY_OPTIONS.find((item) => item.value === config.way) ??
    CLAIM_ALL_WAY_OPTIONS[0]
  const ask: ClaimAllAsk = {
    replyMs: Number(config.ask.reply),
    shares: getClaimAllShares(config.ask),
    isClaimed: config.ask.result !== "failed",
  }
  return { way, ask, plan: CLAIM_ALL_WAY_PLANS[way].build(ask) }
}

/** 重要的時刻：text 寫給開發，label 是時間列上的字，沒有就不標在時間列 */
type ClaimAllMoment = Omit<CompareMark, "label"> & {
  text: string
  label?: string
}

/** 重要的時刻，照先後排；沒領到就只有結果回來與跳提示 */
const getMoments = (
  { readAt, confirmAt, closeAt, creditAt, nextAt }: ClaimAllPlan,
  { replyMs }: ClaimAllAsk,
) => {
  const isFailed = readAt === undefined
  const moments: (Omit<ClaimAllMoment, "ms"> & { ms?: number })[] = [
    { ms: replyMs, text: "結果回來", label: "回來", side: "left" },
    {
      ms: confirmAt,
      text: "可以按 CONFIRM",
      label: confirmAt === readAt ? undefined : "可以按",
      side: "right",
      isMinor: true,
    },
    { ms: readAt, text: "看到完整金額", label: "看到金額", side: "right" },
    {
      ms: closeAt,
      text: isFailed ? "跳提示" : "按下 CONFIRM，開始關窗",
      label: isFailed ? "跳提示" : "關窗",
      side: "right",
    },
    { ms: creditAt, text: "錢進看板", label: "錢進看板", side: "right" },
    { ms: nextAt, text: "可以開下一個窗", side: "right" },
  ]
  return sortBy(
    moments.flatMap(({ ms, ...moment }): ClaimAllMoment[] =>
      ms === undefined ? [] : [{ ...moment, ms: Math.round(ms) }],
    ),
    "ms",
  )
}

/** 某一種做法在目前條件下的時間：小格的一行字、重要的時刻、多久播完、哪一刻最看得出差別 */
export const getClaimAllTiming = (config: CompareConfig): CompareTiming => {
  const { plan, ask } = readPlan(config)
  const { readAt, closeAt, endAt } = plan
  return {
    endMs: endAt,
    poseMs: closeAt + POSE_LAG[ask.isClaimed ? "claimed" : "failed"],
    summary:
      readAt === undefined
        ? `${Math.round(closeAt)} ms 跳提示`
        : `${Math.round(readAt)} ms 看到金額`,
    marks: getMoments(plan, ask).flatMap(({ label, ms, side, isMinor }) =>
      label ? [{ label, ms, side, isMinor }] : [],
    ),
  }
}

/** 看板或入口的金額怎麼換成新的：瞬間換、推出去換、一路跑過去 */
const formatRoll = (title: string, keys: TrackKey[]) => {
  const [first, ...rest] = keys.slice(1)
  const [lastMs, , ease] = rest.at(-1) ?? first
  const time = `${Math.round(first[0])}～${Math.round(lastMs)}`
  if (!rest.length) return `${title}\n- ${Math.round(lastMs)}：瞬間換成新的數`
  if (first[1] === CLAIM_ALL_PUSH_ROW)
    return `${title}\n- ${time}：原本的數往上推出去，新的數從下面進來（${ease?.text}）`
  return `${title}\n- ${time}：從原本的數跑到新的數，前面快後面慢，還差的 =（1 − 進度）的 4 次方`
}

/** 窗裡的一個字停在哪個數字；換太多次的只寫頭尾 */
const formatDigit = (title: string, keys: TrackKey[]) => {
  const [first, ...rest] = keys
  const last = rest.at(-1)
  const text = `${title}：是哪個數字`
  if (!last) return `${text}\n- 一直是 ${first[1]}`
  if (rest.length > 4)
    return `${text}\n- ${Math.round(first[0])}～${Math.round(last[0])}：一路換到 ${last[1]}`
  return [
    text,
    ...keys.map(([ms, value]) => `- ${Math.round(ms)}：${value}`),
  ].join("\n")
}

/** 一樣東西的每一條軌道寫成文字 */
const formatMotion = (
  title: string,
  { row, ...motion }: ClaimAllMotion = {},
  formatRow = formatRoll,
) => [
  ...CLAIM_ALL_DEV_TRACKS.flatMap(({ key, label }) =>
    formatTrack(`${title}：${label}`, motion[key] ?? []),
  ),
  ...(row ? [formatRow(title, row)] : []),
]

/** 某一種做法的完整時間表 */
export const getClaimAllDevText = (config: CompareConfig) => {
  const { way, plan, ask } = readPlan(config)
  const { parts, cut, digits = [], chars = [], levels = [] } = plan
  const { done = [], cards = [] } = plan
  const { rule, wait, fail, shared } = CLAIM_ALL_WAY_PLANS[way]
  const amount = sum(ask.shares)
  const smallTexts = Array.from(formatThousand(amount))
  const bigTexts = getClaimAllChars(amount)
  const conditions = CLAIM_ALL_CONDITIONS.map(({ key, label, options }) => {
    const option = options.find((item) => item.value === config.ask[key])
    return `- ${label}：${option?.label}`
  })
  return [
    [
      "條件",
      ...conditions,
      "- 時刻都從按下領取全部算起，沒寫單位的數字都是毫秒",
      "- 最後「每一段的時間」只對這組條件；別的金額照「怎麼排」的算式算，領到與沒領到要各複製一次",
    ].join("\n"),
    [
      "重要的時刻",
      ...getMoments(plan, ask).map(({ ms, text }) => `- ${ms}：${text}`),
    ].join("\n"),
    `怎麼排\n${rule}`,
    `還沒回來的時候（不管多久都照這個走）\n${wait}`,
    `沒領到的時候\n${fail}`,
    ...(shared ? [`每一種新做法都一樣\n${shared}`] : []),
    `畫面怎麼擺（px 都是手機寬 390 時的數字）\n${CLAIM_ALL_LAYOUT_RULE}`,
    "每一段的時間",
    ...CLAIM_ALL_DEV_PARTS.flatMap(({ key, label }) =>
      formatMotion(label, parts[key]),
    ),
    ...formatTrack("窗的圖：從上面藏掉多少（px）", cut?.top ?? []),
    ...formatTrack("窗的圖：從下面藏掉多少（px）", cut?.bottom ?? []),
    ...digits.flatMap((motion, index) =>
      formatMotion(
        `入口待領金額，第 ${index + 1} 個字「${smallTexts[index]}」`,
        motion,
      ),
    ),
    ...chars.flatMap((motion, index) =>
      formatMotion(
        `窗裡的金額，第 ${index + 1} 個字「${bigTexts[index]}」`,
        motion,
        formatDigit,
      ),
    ),
    ...levels.flatMap((motion, index) =>
      formatMotion(`窗裡的等級標籤 Lv.${index + 1}`, motion),
    ),
    ...formatTrack("入口的按鈕換成已領取（疊上去的不透明度）", done),
    ...cards.flatMap(({ done: cardDone = [], ...motion }, index) => [
      ...formatMotion(`第 ${index + 1} 張任務卡`, motion),
      ...formatTrack(
        `第 ${index + 1} 張任務卡：換成已領（疊上去的不透明度）`,
        cardDone,
      ),
    ]),
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫 */
export const buildClaimAllCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) =>
  buildClaimAllScene(readPlan(config).plan, stage, track)
