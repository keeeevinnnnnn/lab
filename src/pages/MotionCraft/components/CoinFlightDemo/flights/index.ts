import type { FlightWayPlan } from "../../ClaimCoinDemo/detail/flights/common"
import { FLIGHT_DASH } from "../../ClaimCoinDemo/detail/flights/dash"
import {
  buildClaimPlan,
  buildOverFlight,
} from "../../ClaimCoinDemo/detail/plans"
import {
  COIN_FLIGHT_ASK,
  type FlightTotal,
  type FlightWay,
  getFlightAim,
} from "../constants"
import { FLIGHT_ARC } from "./arc"
import { FLIGHT_LOOP } from "./loop"

/** 每一種飛法怎麼飛、怎麼撞 */
export const FLIGHT_WAYS: Record<FlightWay, FlightWayPlan> = {
  arc: FLIGHT_ARC,
  loop: FLIGHT_LOOP,
  dash: FLIGHT_DASH,
  now: {
    build: ({ amount }) => buildOverFlight(amount),
    rule: `- 落點：看板金額的中心
- 飛 400 ＋ 18.7 × √距離，往上與落下各一半
- 最高點：比金額高 距離 × 0.3，最少 48、最多 120
- 途中翻 360 度，過了最高點開始變小，最後一成的時間淡掉`,
  },
}

type FlightPlanOptions = {
  way: FlightWay
  /** 從第幾張卡起飛 */
  card: number
  /** 看板原本的金額大小 */
  total: FlightTotal
}

/** 從按下領取到落進看板的完整時間表：空中分開 → 照選的飛法飛 */
export const buildFlightPlan = ({ way, card, total }: FlightPlanOptions) => {
  const { build, hit } = FLIGHT_WAYS[way]
  const buildFlight = build(getFlightAim(card, total))
  return buildClaimPlan("split", COIN_FLIGHT_ASK, { buildFlight, hit })
}
