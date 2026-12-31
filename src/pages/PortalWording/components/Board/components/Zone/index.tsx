import type { PortalBoard, PortalBoardAsk } from "../../../../types"
import WordCard from "../../../CardBoard/components/WordCard"
import { BoardContext } from "../../boardContext"
import { PeekContext } from "@/components/SpecPage/peekContext"
import usePeekHost from "@/components/SpecPage/usePeekHost"
import { useMemoizedFn } from "ahooks"
import { memo, useMemo, type ReactNode } from "react"

type ZoneProps = {
  board: PortalBoard
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
  children: ReactNode
}

/** 一塊圖 & 點開的字：點哪一塊上的字，就在那一塊下方打開 */
const Zone = memo(({ board, asks, children }: ZoneProps) => {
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
    () => ({ crumb, lines, openId: openKey, panelId, onToggle: handleToggle }),
    [crumb, lines, openKey, panelId, handleToggle],
  )

  return (
    <div>
      <PeekContext.Provider value={peek}>
        <BoardContext.Provider value={context}>
          {children}
        </BoardContext.Provider>
      </PeekContext.Provider>
      {panel}
    </div>
  )
})

Zone.displayName = "Zone"

export default Zone
