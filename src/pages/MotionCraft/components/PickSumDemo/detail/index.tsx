import ComparePage from "../../ComparePage"
import { buildSumCompare, getSumDevText, getSumTiming } from "./compare"
import SumScene from "./components/SumScene"
import { SUM_CONDITIONS, SUM_WAY_OPTIONS } from "./constants"

/** 翻牌結算金額的對照頁：牌翻完之後，總額出場的五種做法 */
const PickSumDetail = () => (
  <ComparePage
    name="pickSum"
    ways={SUM_WAY_OPTIONS}
    conditions={SUM_CONDITIONS}
    Scene={SumScene}
    getTiming={getSumTiming}
    getDevText={getSumDevText}
    build={buildSumCompare}
  />
)

export default PickSumDetail
