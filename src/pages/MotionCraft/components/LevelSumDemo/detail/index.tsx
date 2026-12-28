import ComparePage from "../../ComparePage"
import { buildLevelCompare, getLevelDevText, getLevelTiming } from "./compare"
import LevelScene from "./components/LevelScene"
import { LEVEL_CONDITIONS, LEVEL_WAY_OPTIONS } from "./constants"

/** 逐關加總的對照頁：關數多的時候，等級標籤怎麼呈現 */
const LevelSumDetail = () => (
  <ComparePage
    name="levelSum"
    ways={LEVEL_WAY_OPTIONS}
    conditions={LEVEL_CONDITIONS}
    Scene={LevelScene}
    getTiming={getLevelTiming}
    getDevText={getLevelDevText}
    build={buildLevelCompare}
  />
)

export default LevelSumDetail
