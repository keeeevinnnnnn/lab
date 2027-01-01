import clsx from "clsx"
import { memo } from "react"

type StateProps = {
  label: string
  /** 先照改、還要問的，只畫外框 */
  isAsk?: boolean
}

/** 接在字後面的琥珀小標：要先等誰，或還要問誰 */
const State = memo(({ label, isAsk }: StateProps) => (
  <em className={clsx("detail-state", isAsk && "detail-state--ask")}>
    {label}
  </em>
))

State.displayName = "State"

export default State
