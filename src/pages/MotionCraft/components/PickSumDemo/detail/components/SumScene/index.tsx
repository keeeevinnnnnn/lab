import type { CompareSceneProps } from "../../../../ComparePage/types"
import SumPhone from "../../../components/SumPhone"
import { readSumAmount } from "../../compare"
import { memo } from "react"

/** 手機畫面：牌翻完了，等著出結算金額；小格從上面的獎金露到下面的金額 */
const SumScene = memo(({ ask, isMini, onPlay }: CompareSceneProps) => (
  <SumPhone
    amount={readSumAmount(ask)}
    isTimed
    isMini={isMini}
    onConfirm={onPlay}
  />
))

export default SumScene
