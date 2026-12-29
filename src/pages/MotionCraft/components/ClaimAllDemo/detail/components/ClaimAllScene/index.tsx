import type { CompareSceneProps } from "../../../../ComparePage/types"
import ClaimAllPhone from "../../../components/ClaimAllPhone"
import { CLAIM_ALL_DETAIL_LEVELS } from "../../../constants"
import { getClaimAllShares } from "../../compare"
import { memo } from "react"

/** 手機畫面：看板、入口與任務卡，剛按下領取全部；小格整頁縮小 */
const ClaimAllScene = memo(({ ask, isMini, onPlay }: CompareSceneProps) => (
  <ClaimAllPhone
    levels={CLAIM_ALL_DETAIL_LEVELS}
    shares={getClaimAllShares(ask)}
    isMini={isMini}
    onClaim={onPlay}
  />
))

export default ClaimAllScene
