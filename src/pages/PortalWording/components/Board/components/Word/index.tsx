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
  const { id, now, after, pending } = word

  /** 點開的是哪一個字 */
  const { openId, panelId, onToggle } = useBoard()
  const isOpen = openId === id

  return (
    <button
      type="button"
      className={clsx("board-word", pending && "board-word--pending")}
      aria-expanded={isOpen}
      aria-controls={isOpen ? panelId : undefined}
      onClick={(event) => onToggle(id, event.currentTarget)}
    >
      <Rich text={pending ? now : after || "拿掉"} isSlashBreak />
      {pending && (
        <i className="board-pending">{PORTAL_PENDING_LABELS[pending]}</i>
      )}
    </button>
  )
})

Word.displayName = "Word"

export default Word
