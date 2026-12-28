import ComparePage from "../../ComparePage"
import {
  buildFlightCompare,
  getFlightDevText,
  getFlightTiming,
} from "./compare"
import FlightScene from "./components/FlightScene"
import { FLIGHT_CONDITIONS, FLIGHT_WAY_OPTIONS } from "./constants"

/** 金幣飛進看板的對照頁：空中分開之後的四種飛法 */
const CoinFlightDetail = () => (
  <ComparePage
    name="coinFlight"
    ways={FLIGHT_WAY_OPTIONS}
    conditions={FLIGHT_CONDITIONS}
    Scene={FlightScene}
    getTiming={getFlightTiming}
    getDevText={getFlightDevText}
    build={buildFlightCompare}
  />
)

export default CoinFlightDetail
