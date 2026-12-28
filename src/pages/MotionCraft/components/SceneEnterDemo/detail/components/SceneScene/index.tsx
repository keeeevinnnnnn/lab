import type { CompareSceneProps } from "../../../../ComparePage/types"
import ScenePhone from "../../../components/ScenePhone"
import { memo } from "react"

/** 手機畫面：進度條剛跑滿；小格只露出中間那一段 */
const SceneScene = memo(({ isMini, onPlay }: CompareSceneProps) => (
  <ScenePhone percent={100} isFolding isMini={isMini} onClaim={onPlay} />
))

export default SceneScene
