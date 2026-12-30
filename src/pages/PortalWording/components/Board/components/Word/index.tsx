import type { PortalBoardWord } from "../../../../types"
import { useBoard } from "../../boardContext"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo } from "react"

type WordProps = {
  word: PortalBoardWord
}

/** 點得開的新字：新字 → 不只換字、這次不做 → 等回覆的是第幾題 */
const Word = memo(({ word }: WordProps) => {
  const { id, row, after, isMore, isHold } = word

  /** 等回覆的題目 & 展開狀態 */
  const { asks, openId, detailsId, onToggle } = useBoard()

  return (
    <button
      type="button"
      className={clsx("board-word", isHold && "board-word--hold")}
      aria-expanded={openId === id}
      aria-controls={detailsId}
      onClick={() => onToggle(id)}
    >
      <Rich text={after || "拿掉"} isSlashBreak />
      {isMore && <i className="board-extra">不只換字</i>}
      {isHold && <i className="board-extra">這次不做</i>}
      {asks.map(
        ({ link, rows }, i) =>
          row !== undefined &&
          rows.includes(row) && (
            <i key={i} className="board-askNo" title={link.text}>
              {i + 1}
            </i>
          ),
      )}
    </button>
  )
})

Word.displayName = "Word"

export default Word
