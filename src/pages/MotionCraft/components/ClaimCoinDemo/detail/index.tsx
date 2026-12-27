import ComparePage from "../../ComparePage"
import { buildClaimCompare, getClaimDevText, getClaimTiming } from "./compare"
import ClaimScene from "./components/ClaimScene"
import { CLAIM_CONDITIONS, CLAIM_WAY_OPTIONS } from "./constants"

/** 領取鈕變金幣的對照頁：按下領取之後的八種過渡 */
const ClaimCoinDetail = () => (
  <ComparePage
    name="claimCoin"
    ways={CLAIM_WAY_OPTIONS}
    conditions={CLAIM_CONDITIONS}
    Scene={ClaimScene}
    getTiming={getClaimTiming}
    getDevText={getClaimDevText}
    build={buildClaimCompare}
  />
)

export default ClaimCoinDetail
