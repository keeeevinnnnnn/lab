import type { CompareSceneProps } from "../../../../ComparePage/types"
import ClaimScreen from "../../../components/ClaimScreen"
import { memo } from "react"

/** 手機畫面：剛按下領取；小格只露出領取鈕那一塊 */
const ClaimScene = memo(({ isMini, onPlay }: CompareSceneProps) => (
  <ClaimScreen isMini={isMini} onClaim={onPlay} />
))

export default ClaimScene
