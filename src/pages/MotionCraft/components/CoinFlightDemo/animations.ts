import { readTrack } from "../../tracks"
import { buildClaimScene } from "../ClaimCoinDemo/detail/animations"
import type { ClaimPlan } from "../ClaimCoinDemo/detail/plans"
import { COIN_FLIGHT_ASK, getFlightStart } from "./constants"
import { range } from "lodash"

/** 路線每隔幾毫秒取一點 */
const TRACE_STEP_MS = 12

/** 任務卡那一半：按鈕收成圓 → 空中分開 → 金幣飛出去 */
export const buildCoinScene = (
  card: HTMLElement,
  plan: ClaimPlan,
  track: (animation: Animation) => void,
) => buildClaimScene({ stage: card, plan, ask: COIN_FLIGHT_ASK, track })

/** 金幣從起飛到碰到看板走過的路線，寫成 svg 的路徑 */
export const getFlightTrace = (card: number, plan: ClaimPlan) => {
  const { x: startX, y: startY } = getFlightStart(card)
  const readX = readTrack(plan.x)
  const readY = readTrack(plan.y)
  const points = [
    ...range(plan.leaveAt, plan.doneAt, TRACE_STEP_MS),
    plan.doneAt,
  ].map((ms) => {
    const x = startX + readX(ms)
    const y = startY + readY(ms)
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })
  return `M${points.join("L")}`
}
