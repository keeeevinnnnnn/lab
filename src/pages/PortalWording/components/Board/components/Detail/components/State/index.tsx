import { memo } from "react"

type StateProps = {
  label: string
}

/** 接在字後面的琥珀小標：要先等誰 */
const State = memo(({ label }: StateProps) => (
  <em className="detail-state">{label}</em>
))

State.displayName = "State"

export default State
