import { getSpecItemLink, isSpecNewTab } from "../../constants"
import { useSpec } from "../../context"
import { usePeek } from "../../peekContext"
import type { SpecRefTarget } from "../../types"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, useId, type MouseEvent, type ReactNode } from "react"

type PeekLinkProps = {
  /** 指到哪一節、哪一列 */
  target: SpecRefTarget
  /** 整條都是連結的清單自己帶樣子，沒有就用文字連結的樣子 */
  className?: string
  /** 名字被截斷時，滑鼠停著看得到完整的 */
  title?: string
  children: ReactNode
}

/** 在下面打開的連結，字的後面都有一個「⌄」；按著鍵盤的組合鍵點會開新分頁 */
const PeekLink = memo(
  ({ target, className, title, children }: PeekLinkProps) => {
    /** 跳到別的小節 */
    const { onJump } = useSpec()
    /** 要打開在哪裡 */
    const peek = usePeek()
    /** 這一顆連結自己的代號 */
    const linkId = useId()

    const { no, row } = target
    const isOpen = peek?.openKey === linkId

    /** 點 → 在下面打開，再點一次收起；沒有地方可以打開就跳過去 */
    const handleClick = useMemoizedFn((event: MouseEvent<HTMLElement>) => {
      event.stopPropagation()
      if (isSpecNewTab(event)) return
      event.preventDefault()
      const el = event.currentTarget
      if (peek) return peek.onToggle(linkId, { target }, el)
      onJump(no, { el }, row)
    })

    return (
      <a
        className={clsx(styles.peekLink, className ?? styles.inline)}
        href={getSpecItemLink(no, row)}
        title={title}
        aria-expanded={isOpen}
        aria-controls={isOpen ? peek?.panelId : undefined}
        onClick={handleClick}
      >
        {children}
      </a>
    )
  },
)

PeekLink.displayName = "PeekLink"

export default PeekLink
