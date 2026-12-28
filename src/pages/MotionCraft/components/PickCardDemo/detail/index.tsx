import ComparePage from "../../ComparePage"
import { buildPickCompare, getPickDevText, getPickTiming } from "./compare"
import PickScene from "./components/PickScene"
import { PICK_CONDITIONS, PICK_WAY_OPTIONS } from "./constants"

/** 二選一翻牌的對照頁：按下 CONFIRM 到看見輸贏的幾種做法 */
const PickCardDetail = () => (
  <ComparePage
    name="pickCard"
    ways={PICK_WAY_OPTIONS}
    conditions={PICK_CONDITIONS}
    Scene={PickScene}
    getTiming={getPickTiming}
    getDevText={getPickDevText}
    build={buildPickCompare}
  />
)

export default PickCardDetail
