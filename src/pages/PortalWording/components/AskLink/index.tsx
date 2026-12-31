import styles from "./index.module.scss"
import { memo, type ReactNode } from "react"

type AskLinkProps = {
  /** 標籤上的字 */
  label: string
  /** 等哪幾題回覆，沒有題目的不寫 */
  children?: ReactNode
}

/** 橘色標籤，後面接等哪一題 */
const AskLink = memo(({ label, children }: AskLinkProps) => (
  <span className={styles.askLink}>
    <i className="askLink-tag">{label}</i>
    {children}
  </span>
))

AskLink.displayName = "AskLink"

export default AskLink
