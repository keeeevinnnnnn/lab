import { getSpecItemLink, isSpecNewTab } from "../../constants"
import { useSpec } from "../../context"
import { usePeek } from "../../peekContext"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import { memo, type MouseEvent, type ReactNode } from "react"

type GoLinkProps = {
  /** 去哪一節 */
  no: string
  /** 去那一節規則表的哪一列 */
  row?: string
  children: ReactNode
}

/** 帶你過去的連結，字的後面都有一個「›」；按著鍵盤的組合鍵點會開新分頁 */
const GoLink = memo(({ no, row, children }: GoLinkProps) => {
  /** 跳到別的小節 */
  const { onJump } = useSpec()
  /** 在打開的那一塊裡面時，是從哪一顆連結打開的 */
  const originEl = usePeek()?.originEl

  /** 點 → 跳過去，回來時標出原本在讀的那一列 */
  const handleClick = useMemoizedFn((event: MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    if (isSpecNewTab(event)) return
    event.preventDefault()
    onJump(no, { el: originEl ?? event.currentTarget }, row)
  })

  return (
    <a
      className={styles.goLink}
      href={getSpecItemLink(no, row)}
      onClick={handleClick}
    >
      {children}
    </a>
  )
})

GoLink.displayName = "GoLink"

export default GoLink
