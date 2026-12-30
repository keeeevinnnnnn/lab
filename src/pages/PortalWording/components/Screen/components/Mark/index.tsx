import styles from "./index.module.scss"
import clsx from "clsx"
import type { ReactNode } from "react"
import { memo } from "react"

type MarkProps = {
  /** 正在講的就是這一塊 */
  isFocused: boolean
  /** 這個版本沒有這個東西，虛線框裡寫的字 */
  emptyText?: string
  /** 圈住一整塊，不是一個字 */
  isBlock?: boolean
  children: ReactNode
}

/** 標出這次有動的地方：改過的、正在講的、這個版本沒有的 */
const Mark = memo(({ isFocused, emptyText, isBlock, children }: MarkProps) => (
  <span
    className={clsx(
      styles.mark,
      emptyText && styles["mark--empty"],
      isBlock && styles["mark--block"],
    )}
    data-focus={isFocused || undefined}
  >
    {children}
    {emptyText && <span className={styles.markEmptyText}>{emptyText}</span>}
  </span>
))

export default Mark
