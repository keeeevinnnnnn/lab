import type { PortalBoard, PortalBoardAsk } from "../../../../types"
import WordCard from "../../../CardBoard/components/WordCard"
import { BoardContext, useBoard } from "../../boardContext"
import { PeekContext } from "@/components/SpecPage/peekContext"
import usePeekHost from "@/components/SpecPage/usePeekHost"
import { useMemoizedFn } from "ahooks"
import { memo, useMemo, type ReactNode } from "react"

type ZoneProps = {
  board: PortalBoard
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
  /** 畫的是改完的樣子 */
  isDone?: boolean
  /** 接在點開的字下面的另一張圖 */
  below?: ReactNode
  children: ReactNode
}

/** 一塊圖 & 點開的字：點哪一塊上的字，就在那一塊下方打開 */
const Zone = memo(({ board, asks, isDone, below, children }: ZoneProps) => {
  /** 上面那張圖點開的字 */
  const { openId: upperId } = useBoard()
  /** 這一塊下方的面板 */
  const { context: peek, panel, openKey } = usePeekHost()

  /** 點圖上的字 → 在這一塊下方打開它，再點一次收起 */
  const handleToggle = useMemoizedFn((id: string, el: HTMLElement) => {
    const word = board.words.find((it) => it.id === id)
    if (!word) return
    const title = (word.isHold ? word.now : word.after) || word.now
    const content = <WordCard word={word} asks={asks} />
    peek.onToggle(id, { custom: { title, content } }, el)
  })

  const { crumb, lines } = board
  const { panelId } = peek
  /** 圖上的字用的：麵包屑、每一格、點開哪一個 */
  const context = useMemo(
    () => ({
      crumb,
      lines,
      isDone,
      openId: openKey,
      upperId,
      panelId,
      onToggle: handleToggle,
    }),
    [crumb, lines, isDone, openKey, upperId, panelId, handleToggle],
  )

  return (
    <div>
      <PeekContext.Provider value={peek}>
        <BoardContext.Provider value={context}>
          {children}
        </BoardContext.Provider>
      </PeekContext.Provider>
      {panel}
      <BoardContext.Provider value={context}>{below}</BoardContext.Provider>
    </div>
  )
})

Zone.displayName = "Zone"

export default Zone
