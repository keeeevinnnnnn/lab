import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type WayTagProps = {
  /** 我們建議的 */
  isSuggested?: boolean
  /** 要注意的地方 */
  warning?: string
}

/** 做法的標籤：要注意的地方，或我們建議的才顯示 */
const WayTag = memo(({ isSuggested, warning }: WayTagProps) => {
  if (!warning && !isSuggested) return null

  return (
    <span className={clsx(styles.wayTag, warning && styles["wayTag--warn"])}>
      {warning ?? "建議"}
    </span>
  )
})

export default WayTag
