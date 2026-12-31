import { toSpecTarget } from "../../constants"
import { useSpec } from "../../context"
import PeekHost from "../PeekHost"
import PeekLink from "../PeekLink"
import styles from "./index.module.scss"
import { memo } from "react"

/** 別章指回這一節的事：還沒定的、可能被改寫的，點一句在下面看原文。沒有就不顯示 */
const Backlinks = memo(() => {
  /** 現在畫的小節 & 整份內容的索引 */
  const { itemNo, index } = useSpec()
  /** 指回這一節的每一句 */
  const links = itemNo ? index?.backlinks.get(itemNo) : undefined

  if (!links?.length) return null

  return (
    <div className={styles.specBacklinks}>
      {/* 這一節還有 {{a}} 件事沒定 */}
      <span className="specBacklinks-lead">
        這一節還有 {links.length} 件事沒定
      </span>
      <ul className="specBacklinks-list">
        {links.map(({ label, no, row, name, text }) => (
          <li key={`${no}-${row}`}>
            <PeekHost>
              {/* 標籤 → 出處 → 問的話 */}
              <PeekLink
                target={toSpecTarget(no, row)}
                className="specBacklinks-row"
              >
                <span className="specBacklinks-tag">{label}</span>
                <span className="specBacklinks-name">{name}</span>
                <span className="specBacklinks-text">{text}</span>
              </PeekLink>
            </PeekHost>
          </li>
        ))}
      </ul>
    </div>
  )
})

Backlinks.displayName = "Backlinks"

export default Backlinks
