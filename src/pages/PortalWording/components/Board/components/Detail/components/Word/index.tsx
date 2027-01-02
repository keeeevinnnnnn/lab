import type { PortalDetailWord } from "../../../../../../types"
import WordCard from "../../../../../CardBoard/components/WordCard"
import State from "../State"
import Rich from "@/components/SpecPage/components/Rich"
import { usePeek } from "@/components/SpecPage/peekContext"
import { useMemoizedFn } from "ahooks"
import { memo, useId, type MouseEvent } from "react"

type WordProps = {
  item: PortalDetailWord
}

/** 細節裡點得開的一個字：舊字 → 新字 → 要先等誰 */
const Word = memo(({ item }: WordProps) => {
  /** 要打開在哪裡 */
  const peek = usePeek()
  /** 這一個字自己的代號 */
  const id = useId()

  const { now, after, word, row } = item
  const isOpen = peek?.openKey === id

  /** 點 → 在這一列下面打開這個字，再點一次收起 */
  const handleClick = useMemoizedFn((event: MouseEvent<HTMLElement>) => {
    const title = word.after || word.now
    const content = <WordCard word={word} />
    peek?.onToggle(id, { custom: { title, content } }, event.currentTarget)
  })

  return (
    <button
      type="button"
      className="detail-word"
      data-row={row}
      aria-expanded={isOpen}
      aria-controls={isOpen ? peek?.panelId : undefined}
      onClick={handleClick}
    >
      {now && (
        <s>
          <Rich text={now} isSlashBreak />
        </s>
      )}
      <mark>{after || "拿掉"}</mark>
      {word.wait && <State label={word.wait.label} />}
    </button>
  )
})

Word.displayName = "Word"

export default Word
