import { PORTAL_PENDING_LABELS } from "../../../../constants"
import type { PortalBoardAsk, PortalBoardWord } from "../../../../types"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"
import { useSpec } from "@/components/SpecPage/context"
import { memo } from "react"

type NotesProps = {
  asks: PortalBoardAsk[]
  words: PortalBoardWord[]
  /** 運營沒寫、我們先定的 */
  decided: string[]
}

/** 圖下方的短清單：還沒決定的 → 先不要改的 → 我們先定的，一件一句 */
const Notes = memo(({ asks, words, decided }: NotesProps) => {
  /** 跳到別的小節 */
  const { onJump } = useSpec()

  /** 要等別的功能的字 */
  const waits = words.filter(({ wait }) => wait)
  if (!asks.length && !waits.length && !decided.length) return null

  /** 一題問到圖上的哪幾個字 */
  const getAskWords = (rows: PortalBoardAsk["rows"]) =>
    words.flatMap(({ row, now, cases = [] }) => [
      ...(row !== undefined && rows.includes(row) ? [now] : []),
      ...cases.filter(({ when }) => rows.includes(when)).map((it) => it.now),
    ])

  return (
    <ul className={styles.notes}>
      {/* 還沒決定的：哪幾個字 → 在問什麼 → 去哪一題 */}
      {asks.map(({ link, rows }) => (
        <li key={`${link.no}-${link.row}`}>
          <i className="notes-tag notes-tag--pending">
            {PORTAL_PENDING_LABELS.ask}
          </i>
          <div>
            {rows.length > 0 && (
              <b className="notes-word">{getAskWords(rows).join("、")}</b>
            )}
            {link.text}
            <button
              type="button"
              className="notes-go"
              onClick={(event) =>
                onJump(link.no, { el: event.currentTarget }, link.row)
              }
            >
              {link.no} 第 {link.row} 題 ›
            </button>
          </div>
        </li>
      ))}

      {/* 先不要改的：哪個字 → 要等什麼 */}
      {waits.map(({ id, now, wait }) => (
        <li key={id}>
          <i className="notes-tag notes-tag--pending">
            {PORTAL_PENDING_LABELS.wait}
          </i>
          <div>
            <b className="notes-word">{now}</b>要等{wait}
          </div>
        </li>
      ))}

      {/* 運營沒寫、我們先定的 */}
      {decided.map((text) => (
        <li key={text}>
          <i className="notes-tag">沒意見就照做</i>
          <div>
            <Rich text={text} />
          </div>
        </li>
      ))}
    </ul>
  )
})

Notes.displayName = "Notes"

export default Notes
