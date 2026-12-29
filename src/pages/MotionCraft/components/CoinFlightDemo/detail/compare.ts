import { formatTrack, type TrackKey } from "../../../tracks"
import {
  CLAIM_COIN_ALL,
  CLAIM_COIN_MISSIONS,
} from "../../ClaimCoinDemo/constants"
import type { ClaimPlan } from "../../ClaimCoinDemo/detail/plans"
import {
  buildLandingScene,
  buildUnclaimedScene,
  FLIGHT_LAND_MS,
  formatLanding,
} from "../../ClaimCoinDemo/landing"
import type {
  CompareAsk,
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildCoinScene, getFlightTrace } from "../animations"
import { COIN_FLIGHT_TOTALS, type FlightTotal } from "../constants"
import { buildFlightPlan, FLIGHT_WAYS } from "../flights"
import {
  FLIGHT_CONDITIONS,
  FLIGHT_LAYOUT_RULE,
  FLIGHT_SHARED_RULE,
  FLIGHT_WAY_OPTIONS,
} from "./constants"
import { findLastIndex } from "lodash"

/** 三張卡由上到下，起飛後多久幾種飛法的位置差最多、金幣也都不是側面（ms） */
const POSE_LAGS = [340, 390, 390]

/** 對照頁選的條件 → 從第幾張卡起飛 & 看板原本的金額大小 */
export const readFlightAsk = ({ card, total }: CompareAsk) => {
  const size: FlightTotal = total === "large" ? "large" : "small"
  const { from } = COIN_FLIGHT_TOTALS[size]
  const { reward } = CLAIM_COIN_MISSIONS[Number(card)]
  const unclaimed: [before: number, after: number] = [
    CLAIM_COIN_ALL,
    CLAIM_COIN_ALL - reward,
  ]
  return {
    card: Number(card),
    total: size,
    from,
    to: from + reward,
    unclaimed,
  }
}

/** 對照頁選的做法與條件 → 哪一種飛法 & 完整時間表 */
const readPlan = (config: CompareConfig) => {
  const { value: way } =
    FLIGHT_WAY_OPTIONS.find((item) => item.value === config.way) ??
    FLIGHT_WAY_OPTIONS[0]
  const { card, total } = readFlightAsk(config.ask)
  const plan = buildFlightPlan({ way, card, total })
  return { way, card, plan, endAt: plan.doneAt + FLIGHT_LAND_MS }
}

/** 重要的時刻，照先後排；最高點只有會拋過頭的才有 */
const getMarks = ({ y, leaveAt, doneAt }: ClaimPlan): CompareMark[] => {
  const [topAt, topY] = y.reduce((top, key) => (key[1] < top[1] ? key : top))
  const [, landY] = y.find(([ms]) => ms >= doneAt) ?? y[y.length - 1]
  const marks: CompareMark[] = [
    { ms: leaveAt, label: "起飛", side: "left" },
    { ms: topAt, label: "最高點", side: "left", isMinor: true },
    { ms: doneAt, label: "入帳", side: "right" },
  ]
  return marks
    .filter(({ label }) => label !== "最高點" || topY < landY - 10)
    .map((mark) => ({ ...mark, ms: Math.round(mark.ms) }))
}

/** 某一種飛法在目前條件下的時間：小格的一行字、重要的時刻、多久播完、哪一刻最看得出差別 */
export const getFlightTiming = (config: CompareConfig): CompareTiming => {
  const { plan, card, endAt } = readPlan(config)
  return {
    endMs: endAt,
    poseMs: plan.leaveAt + POSE_LAGS[card],
    summary: `飛 ${Math.round(plan.doneAt - plan.leaveAt)} ms 入帳`,
    marks: getMarks(plan),
  }
}

/** 軌道改成從某一刻算起，之前的不要 */
const shiftTrack = (keys: TrackKey[], from: number) => {
  const start = findLastIndex(keys, ([ms]) => ms <= from)
  return keys
    .slice(Math.max(start, 0))
    .map(([ms, value, ease], index): TrackKey => [
      Math.max(0, ms - from),
      value,
      index ? ease : undefined,
    ])
}

/** 某一種飛法的完整時間表：條件 → 重要的時刻 → 怎麼排 → 金幣 → 看板 */
export const getFlightDevText = (config: CompareConfig) => {
  const { way, plan } = readPlan(config)
  const { leaveAt, doneAt } = plan
  const conditions = FLIGHT_CONDITIONS.map(({ key, label, options }) => {
    const option = options.find((item) => item.value === config.ask[key])
    return `- ${label}：${option?.label}`
  })
  /** 金幣的一條軌道，從起飛算起 */
  const formatCoin = (label: string, keys: TrackKey[]) =>
    formatTrack(`金幣：${label}`, shiftTrack(keys, leaveAt))
  return [
    [
      "條件",
      ...conditions,
      "- 起飛之前照「領取鈕變金幣：空中分開」做，這裡只有飛行與入帳",
      `- 沒寫單位的數字都是毫秒；金幣從起飛算 0（時間列上的 ${Math.round(leaveAt)}），看板從入帳算 0`,
    ].join("\n"),
    [
      "重要的時刻（從起飛算起）",
      ...getMarks(plan).map(
        ({ ms, label }) => `- ${ms - Math.round(leaveAt)}：${label}`,
      ),
    ].join("\n"),
    `怎麼排\n${FLIGHT_WAYS[way].rule}`,
    ...(way === "now" ? [] : [`每一種新飛法都一樣\n${FLIGHT_SHARED_RULE}`]),
    `畫面怎麼擺\n${FLIGHT_LAYOUT_RULE}`,
    `金幣，從起飛算起（${Math.round(doneAt - leaveAt)} 入帳）`,
    ...formatCoin("左右位移（px）", plan.x),
    ...formatCoin("上下位移（px）", plan.y),
    ...formatCoin("寬的倍數", plan.scaleX),
    ...formatCoin("高的倍數", plan.scaleY),
    ...formatCoin("左右翻（度）", plan.angle),
    ...formatCoin("不透明度", plan.opacity),
    ...formatLanding(plan.hit),
  ].join("\n\n")
}

/** 在一個畫面上建立某一種飛法的所有動畫；小格再畫出金幣的路線 */
export const buildFlightCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) => {
  const { card, plan, endAt } = readPlan(config)
  const { hit, leaveAt, doneAt } = plan
  const element = stage.querySelector<HTMLElement>(`[data-card="${card}"]`)
  if (element) buildCoinScene(element, plan, track)
  buildUnclaimedScene({ stage, at: leaveAt, endAt, track })
  buildLandingScene({ stage, hit, at: doneAt, endAt, track })
  stage
    .querySelector(".flightPhone-trace path")
    ?.setAttribute("d", getFlightTrace(card, plan))
}
