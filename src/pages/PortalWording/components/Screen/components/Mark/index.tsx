import styles from "./index.module.scss"
import type { ReactNode } from "react"
import { memo } from "react"

type MarkProps = {
  /** 正在講的就是這一塊 */
  isFocused?: boolean
  children: ReactNode
}

/** 圈住這次有動的一整塊：改過的、正在講的 */
const Mark = memo(({ isFocused, children }: MarkProps) => (
  <span className={styles.mark} data-focus={isFocused || undefined}>
    {children}
  </span>
))

export default Mark
