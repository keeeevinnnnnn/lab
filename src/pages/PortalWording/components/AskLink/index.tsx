import { PORTAL_PENDING_LABELS } from "../../constants"
import type { PortalPending } from "../../types"
import styles from "./index.module.scss"
import { memo, type ReactNode } from "react"

type AskLinkProps = {
  pending: PortalPending
  /** 等哪幾題回覆，先不要改的沒有 */
  children?: ReactNode
}

/** 還不能動的標籤，後面接等哪一題 */
const AskLink = memo(({ pending, children }: AskLinkProps) => (
  <span className={styles.askLink}>
    <i className="askLink-tag">{PORTAL_PENDING_LABELS[pending]}</i>
    {children}
  </span>
))

AskLink.displayName = "AskLink"

export default AskLink
