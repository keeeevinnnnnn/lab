import { PORTAL_PENDING_LABELS } from "../../../../constants"
import type { PortalBoardWord } from "../../../../types"
import { useBoard } from "../../boardContext"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo } from "react"

type WordProps = {
  word: PortalBoardWord
}

/** 點得開的字：要改的寫新字；還不能動的寫現在的字，旁邊標為什麼 */
const Word = memo(({ word }: WordProps) => {
  const { id, row, now, after, isMore, isHold, pending } = word

  /** 等回覆的題目 & 展開狀態 */
  const { isCard, asks, openId, detailsId, onToggle } = useBoard()

  return (
    <button
      type="button"
      data-word={id}
      className={clsx(
        "board-word",
        isHold && "board-word--hold",
        pending && "board-word--pending",
      )}
      aria-expanded={openId === id}
      aria-controls={detailsId}
      onClick={() => onToggle(id)}
    >
      <Rich text={pending ? now : after || "拿掉"} isSlashBreak />
      {pending && (
        <i className="board-pending">{PORTAL_PENDING_LABELS[pending]}</i>
      )}
      {/* 字卡版的這幾樣寫在圖下方與字卡裡 */}
      {!isCard && (
        <>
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
        </>
      )}
    </button>
  )
})

Word.displayName = "Word"

export default Word
