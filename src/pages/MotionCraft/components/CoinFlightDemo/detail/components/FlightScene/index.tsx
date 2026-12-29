import type { CompareSceneProps } from "../../../../ComparePage/types"
import FlightPhone from "../../../components/FlightPhone"
import { readFlightAsk } from "../../compare"
import { memo } from "react"

/** 手機畫面：看板與三張任務卡，剛按下其中一張的領取；小格整頁縮小 */
const FlightScene = memo(({ ask, isMini, onPlay }: CompareSceneProps) => {
  const { card, from, to, unclaimed } = readFlightAsk(ask)
  return (
    <FlightPhone
      from={from}
      to={to}
      unclaimed={unclaimed}
      isMini={isMini}
      claimable={card}
      onClaim={onPlay}
    />
  )
})

export default FlightScene
