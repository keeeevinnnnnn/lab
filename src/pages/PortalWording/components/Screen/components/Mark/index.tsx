import styles from "./index.module.scss"
import clsx from "clsx"
import type { ReactNode } from "react"
import { memo } from "react"

type MarkProps = {
  /** 正在講的就是這一塊 */
  isFocused: boolean
  /** 這個版本沒有這個東西，只留位置 */
  isEmpty?: boolean
  /** 圈住一整塊，不是一個字 */
  isBlock?: boolean
  children: ReactNode
}

/** 標出這次有動的地方：平常細框，正在講的粗框，這個版本沒有的虛線框 */
const Mark = memo(({ isFocused, isEmpty, isBlock, children }: MarkProps) => (
  <span
    className={clsx(
      styles.mark,
      isEmpty && styles["mark--empty"],
      isBlock && styles["mark--block"],
    )}
    data-focus={isFocused || undefined}
  >
    {children}
  </span>
))

export default Mark
