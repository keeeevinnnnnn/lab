import { PORTAL_PENDING_LABELS } from "../../constants"
import type { PortalPending } from "../../types"
import styles from "./index.module.scss"
import { useSpec } from "@/components/SpecPage/context"
import type { SpecBacklink } from "@/components/SpecPage/types"
import { memo } from "react"

type AskLinkProps = {
  pending: PortalPending
  /** 等哪幾題回覆，先不要改的沒有 */
  asks: Pick<SpecBacklink, "no" | "row">[]
}

/** 還不能動的標籤，接著去哪一題 */
const AskLink = memo(({ pending, asks }: AskLinkProps) => {
  /** 跳到別的小節 */
  const { onJump } = useSpec()

  return (
    <span className={styles.askLink}>
      <i className="askLink-tag">{PORTAL_PENDING_LABELS[pending]}</i>
      {asks.map(({ no, row }) => (
        <button
          key={`${no}-${row}`}
          type="button"
          onClick={(event) => onJump(no, { el: event.currentTarget }, row)}
        >
          {no} {row && `第 ${row} 題`} ›
        </button>
      ))}
    </span>
  )
})

AskLink.displayName = "AskLink"

export default AskLink
