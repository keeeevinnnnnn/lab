import type { CompareSceneProps } from "../../../../ComparePage/types"
import FeaturedPhone from "../../../components/FeaturedPhone"
import { readFeaturedRewards } from "../../compare"
import { memo, useMemo } from "react"

/** 手機畫面：剛按下領取全部的大精選；小格整支縮小 */
const FeaturedScene = memo(({ ask, isMini, onPlay }: CompareSceneProps) => {
  /** 每一關各領多少 */
  const rewards = useMemo(() => readFeaturedRewards(ask), [ask])

  return (
    <FeaturedPhone
      isCompare
      rewards={rewards}
      isMini={isMini}
      onClaim={onPlay}
    />
  )
})

export default FeaturedScene
