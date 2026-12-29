import ComparePage from "../../ComparePage"
import {
  buildResultCompare,
  getResultDevText,
  getResultTiming,
} from "./compare"
import ResultScene from "./components/ResultScene"
import { RESULT_CONDITIONS, RESULT_WAY_OPTIONS } from "./constants"

/** 單張領取彈窗的對照頁：按鈕變成什麼來等結果的四種做法 */
const ClaimResultDetail = () => (
  <ComparePage
    name="claimResult"
    ways={RESULT_WAY_OPTIONS}
    conditions={RESULT_CONDITIONS}
    Scene={ResultScene}
    getTiming={getResultTiming}
    getDevText={getResultDevText}
    build={buildResultCompare}
  />
)

export default ClaimResultDetail
