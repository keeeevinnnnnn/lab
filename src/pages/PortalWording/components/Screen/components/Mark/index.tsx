import styles from "./index.module.scss"
import clsx from "clsx"
import type { ReactNode } from "react"
import { memo } from "react"

type MarkProps = {
  /** 正在講的就是這一塊 */
  isFocused?: boolean
  /** 這個版本沒有這一塊，虛線框裡寫的字 */
  emptyText?: string
  children: ReactNode
}

/** 圈住這次有動的一整塊：改過的、正在講的、這個版本沒有的 */
const Mark = memo(({ isFocused, emptyText, children }: MarkProps) => (
  <span
    className={clsx(styles.mark, emptyText && styles["mark--empty"])}
    data-focus={isFocused || undefined}
  >
    {children}
    {emptyText && <span className={styles.markEmptyText}>{emptyText}</span>}
  </span>
))

export default Mark
