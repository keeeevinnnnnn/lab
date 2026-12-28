import ComparePage from "../../ComparePage"
import {
  buildClaimAllCompare,
  getClaimAllDevText,
  getClaimAllTiming,
} from "./compare"
import ClaimAllScene from "./components/ClaimAllScene"
import {
  CLAIM_ALL_CONDITIONS,
  CLAIM_ALL_WAY_OPTIONS,
  getClaimAllNote,
} from "./constants"

/** 一鍵領取的對照頁：按下領取全部到錢進看板的幾種做法 */
const ClaimAllDetail = () => (
  <ComparePage
    name="claimAll"
    ways={CLAIM_ALL_WAY_OPTIONS}
    conditions={CLAIM_ALL_CONDITIONS}
    Scene={ClaimAllScene}
    getTiming={getClaimAllTiming}
    getDevText={getClaimAllDevText}
    getNote={getClaimAllNote}
    build={buildClaimAllCompare}
  />
)

export default ClaimAllDetail
