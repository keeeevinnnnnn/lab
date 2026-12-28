import ComparePage from "../../ComparePage"
import { buildGameCompare, getGameDevText, getGameTiming } from "./compare"
import GameScene from "./components/GameScene"
import { GAME_CONDITIONS, GAME_WAY_OPTIONS, getGameNote } from "./constants"

/** 遊戲列表與徽章的對照頁：進頁面、換分類時怎麼出現 */
const GameListDetail = () => (
  <ComparePage
    name="gameList"
    ways={GAME_WAY_OPTIONS}
    conditions={GAME_CONDITIONS}
    Scene={GameScene}
    getTiming={getGameTiming}
    getDevText={getGameDevText}
    getNote={getGameNote}
    build={buildGameCompare}
  />
)

export default GameListDetail
