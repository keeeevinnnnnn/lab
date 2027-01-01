import type { PortalBoard, PortalBoardAsk } from "../../../../types"
import WordCard from "../../../CardBoard/components/WordCard"
import { BoardContext, useBoard, type BoardHead } from "../../boardContext"
import usePeekHost from "@/components/SpecPage/usePeekHost"
import { useMemoizedFn } from "ahooks"
import { memo, useMemo, type ReactNode } from "react"

type ZoneProps = {
  board: PortalBoard
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
  /** 抬頭要寫的 */
  head: BoardHead
  /** 畫的是改完的樣子 */
  isDone?: boolean
  children: ReactNode
}

/** 一塊圖的字 & 點開哪一個：點開的那一塊由裡面的圖決定放在哪裡 */
const Zone = memo(({ board, asks, head, isDone, children }: ZoneProps) => {
  /** 外面那一塊圖 */
  const outer = useBoard()
  /** 這一塊圖點開的字 */
  const { context: peek, panel, openKey } = usePeekHost()

  // 只有改完的樣子跟著上面那張標；點開的說明裡也可能有別節的圖，不能跟著外面的標
  const upperId = isDone ? outer.openId : undefined

  /** 點圖上的字 → 在圖的下方打開它，再點一次收起 */
  const handleToggle = useMemoizedFn((id: string, el: HTMLElement) => {
    const word = board.words.find((it) => it.id === id)
    if (!word) return
    const title = (word.isHold ? word.now : word.after) || word.now
    const content = <WordCard word={word} asks={asks} />
    peek.onToggle(id, { custom: { title, content } }, el)
  })

  const { crumb, lines } = board
  const { panelId } = peek
  /** 裡面的圖用的：麵包屑、每一格、點開哪一個、抬頭 */
  const context = useMemo(
    () => ({
      ...head,
      crumb,
      lines,
      asks,
      isDone,
      openId: openKey,
      upperId,
      panel,
      panelId,
      onToggle: handleToggle,
    }),
    [
      head,
      crumb,
      lines,
      asks,
      isDone,
      openKey,
      upperId,
      panel,
      panelId,
      handleToggle,
    ],
  )

  return (
    <BoardContext.Provider value={context}>{children}</BoardContext.Provider>
  )
})

Zone.displayName = "Zone"

export default Zone
