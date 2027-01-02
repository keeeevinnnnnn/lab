import { PORTAL_HOLD_LABEL } from "../../../../constants"
import type { PortalBoardWord } from "../../../../types"
import { useBoard } from "../../boardContext"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo } from "react"

type WordProps = {
  word: PortalBoardWord
}

/** 點得開的字：要改的寫新字；先不要改的寫現在的字，旁邊加標籤；要先等別人的，右上角有一點 */
const Word = memo(({ word }: WordProps) => {
  const { id, now, after, wait, isHold } = word

  /** 點開的是哪一個字 */
  const { openId, panelId, onToggle } = useBoard()

  const isOpen = openId === id

  return (
    <button
      type="button"
      className={clsx("board-word", isHold && "board-word--pending")}
      aria-expanded={isOpen}
      aria-controls={isOpen ? panelId : undefined}
      onClick={(event) => onToggle(id, event.currentTarget)}
    >
      <Rich text={isHold ? now : after || "拿掉"} isSlashBreak />
      {wait && <i className="board-dot" />}
      {isHold && <i className="board-pending">{PORTAL_HOLD_LABEL}</i>}
    </button>
  )
})

Word.displayName = "Word"

export default Word
