import type { CompareSceneProps } from "../../../../ComparePage/types"
import ResultPhone from "../../../components/ResultPhone"
import { readResultMission } from "../../compare"
import { memo } from "react"

/** 手機畫面：剛按下領取的任務卡；小格整支縮小 */
const ResultScene = memo(({ ask, isMini, onPlay }: CompareSceneProps) => (
  <ResultPhone
    mission={readResultMission(ask)}
    isMini={isMini}
    onClaim={onPlay}
  />
))

export default ResultScene
