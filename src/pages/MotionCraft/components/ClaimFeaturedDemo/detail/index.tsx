import ComparePage from "../../ComparePage"
import {
  buildFeaturedCompare,
  getFeaturedDevText,
  getFeaturedTiming,
} from "./compare"
import FeaturedScene from "./components/FeaturedScene"
import { FEATURED_CONDITIONS, FEATURED_WAY_OPTIONS } from "./constants"

/** 大精選一鍵領取的對照頁：用什麼等結果的四種做法 */
const ClaimFeaturedDetail = () => (
  <ComparePage
    name="claimFeatured"
    ways={FEATURED_WAY_OPTIONS}
    conditions={FEATURED_CONDITIONS}
    Scene={FeaturedScene}
    getTiming={getFeaturedTiming}
    getDevText={getFeaturedDevText}
    build={buildFeaturedCompare}
  />
)

export default ClaimFeaturedDetail
