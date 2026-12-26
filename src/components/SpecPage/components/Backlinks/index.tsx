import { useSpec } from "../../context"
import type { SpecBacklink } from "../../types"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import { memo, type MouseEvent } from "react"

type BacklinkRowProps = {
  /** 指回來的一句 */
  link: SpecBacklink
}

/** 指回來的一句：標籤 → 出處 → 問的話，點了跳到出處 */
const BacklinkRow = memo(({ link }: BacklinkRowProps) => {
  /** 跳到別的小節 */
  const { onJump } = useSpec()

  /** 點這一句 → 跳到出處那一節、那一列 */
  const handleClick = useMemoizedFn((event: MouseEvent<HTMLElement>) =>
    onJump(link.no, { el: event.currentTarget }, link.row),
  )

  return (
    <li>
      <button type="button" className="specBacklinks-row" onClick={handleClick}>
        <span className="specBacklinks-tag">{link.label}</span>
        <span className="specBacklinks-name">{link.name}</span>
        <span className="specBacklinks-text">{link.text}</span>
        <span className="specBacklinks-go">›</span>
      </button>
    </li>
  )
})

BacklinkRow.displayName = "BacklinkRow"

/** 別章指回這一節的事：還沒定的、可能被改寫的。沒有就不顯示 */
const Backlinks = memo(() => {
  /** 現在畫的小節 & 整份內容的索引 */
  const { itemNo, index } = useSpec()
  /** 指回這一節的每一句 */
  const links = itemNo ? index?.backlinks.get(itemNo) : undefined

  if (!links?.length) return null

  return (
    <div className={styles.specBacklinks}>
      {/* 這一節還有 {{a}} 件事沒定，原文在出處 */}
      <span className="specBacklinks-lead">
        這一節還有 {links.length} 件事沒定，原文在出處
      </span>
      <ul className="specBacklinks-list">
        {links.map((link) => (
          <BacklinkRow key={`${link.no}-${link.row}`} link={link} />
        ))}
      </ul>
    </div>
  )
})

Backlinks.displayName = "Backlinks"

export default Backlinks
