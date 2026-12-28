import type { CompareSceneProps } from "../../../../ComparePage/types"
import GamePhone from "../../../components/GamePhone"
import { getGameSceneTabs } from "../../constants"
import { memo } from "react"

/** 手機畫面：遊戲列表；小格只露出前面幾款 */
const GameScene = memo(({ isMini, ask }: CompareSceneProps) => {
  /** 畫面上放哪兩類 */
  const lists = getGameSceneTabs(ask)

  return (
    <GamePhone tab={lists[0]} lists={lists} hasTabs isTimed isMini={isMini} />
  )
})

export default GameScene
