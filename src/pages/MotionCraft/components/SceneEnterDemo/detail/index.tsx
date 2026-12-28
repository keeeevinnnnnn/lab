import ComparePage from "../../ComparePage"
import { buildSceneCompare, getSceneDevText, getSceneTiming } from "./compare"
import SceneScene from "./components/SceneScene"
import { SCENE_CONDITIONS, SCENE_WAY_OPTIONS } from "./constants"

/** 載入接整頁進場的對照頁：整頁怎麼從進度條攤開 */
const SceneEnterDetail = () => (
  <ComparePage
    name="sceneEnter"
    ways={SCENE_WAY_OPTIONS}
    conditions={SCENE_CONDITIONS}
    Scene={SceneScene}
    getTiming={getSceneTiming}
    getDevText={getSceneDevText}
    build={buildSceneCompare}
  />
)

export default SceneEnterDetail
