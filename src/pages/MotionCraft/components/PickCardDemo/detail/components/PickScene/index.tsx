import type { CompareSceneProps } from "../../../../ComparePage/types"
import PickPhone from "../../../components/PickPhone"
import PickTable from "../../../components/PickTable"
import { PICK_FACE_ROUNDS } from "../../../constants"
import { memo } from "react"

/** 手機畫面：選了左邊那張，剛按下 CONFIRM；小格只露出牌與結果 */
const PickScene = memo(({ isMini, onPlay }: CompareSceneProps) => (
  <PickPhone isMini={isMini}>
    <PickTable
      step="reveal"
      side="left"
      faces={PICK_FACE_ROUNDS[0]}
      isTimed
      isMini={isMini}
      onConfirm={onPlay}
    />
  </PickPhone>
))

export default PickScene
