import type { CompareSceneProps } from "../../../../ComparePage/types"
import SumMarks from "../../../../PickSumDemo/components/SumMarks"
import { SUM_AMOUNTS } from "../../../../PickSumDemo/constants"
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
    >
      {/* 結算金額：小格只看翻牌，不放 */}
      {!isMini && <SumMarks amount={SUM_AMOUNTS.normal} />}
    </PickTable>
  </PickPhone>
))

export default PickScene
