import { PORTAL_HOLD_LABEL } from "../../../../constants"
import type { PortalBoardWord } from "../../../../types"
import { getPortalWordState } from "../../../../wordState"
import { useBoard } from "../../boardContext"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo } from "react"

type WordProps = {
  word: PortalBoardWord
}

/** 點得開的字：要改的寫新字；先不要改的寫現在的字，旁邊加標籤；動手前要先看的，右上角有一點 */
const Word = memo(({ word }: WordProps) => {
  const { id, now, after, isHold } = word

  /** 點開的是哪一個字 & 等回覆的題目 */
  const { openId, panelId, asks, onToggle } = useBoard()

  const isOpen = openId === id
  const state = getPortalWordState(asks, word)

  return (
    <button
      type="button"
      className={clsx("board-word", isHold && "board-word--pending")}
      aria-expanded={isOpen}
      aria-controls={isOpen ? panelId : undefined}
      onClick={(event) => onToggle(id, event.currentTarget)}
    >
      <Rich text={isHold ? now : after || "拿掉"} isSlashBreak />
      {state && <i className={clsx("board-dot", `board-dot--${state}`)} />}
      {isHold && <i className="board-pending">{PORTAL_HOLD_LABEL}</i>}
    </button>
  )
})

Word.displayName = "Word"

export default Word
