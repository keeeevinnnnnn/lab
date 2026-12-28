import type { CompareSceneProps } from "../../../../ComparePage/types"
import LevelPhone from "../../../components/LevelPhone"
import type { LevelWay } from "../../../constants"
import { getLevels } from "../../compare"
import { LEVEL_WAY_OPTIONS } from "../../constants"
import { memo } from "react"

/** 每一種等級標籤都放著，播的時候只有選到的那一種會出現 */
const ALL_WAYS: LevelWay[] = LEVEL_WAY_OPTIONS.map(({ value }) => value)

/** 手機畫面：剛按下領取全部；小格整頁縮小 */
const LevelScene = memo(({ ask, isMini, onPlay }: CompareSceneProps) => (
  <LevelPhone
    ways={ALL_WAYS}
    levels={getLevels(ask)}
    isMini={isMini}
    onClaim={onPlay}
  />
))

export default LevelScene
