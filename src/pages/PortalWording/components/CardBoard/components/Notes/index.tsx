import { getPortalAskName, PORTAL_PENDING_LABELS } from "../../../../constants"
import type {
  PortalBoard,
  PortalBoardAsk,
  PortalBoardWord,
} from "../../../../types"
import styles from "./index.module.scss"
import PeekHost from "@/components/SpecPage/components/PeekHost"
import PeekLink from "@/components/SpecPage/components/PeekLink"
import Rich from "@/components/SpecPage/components/Rich"
import { toSpecTarget } from "@/components/SpecPage/constants"
import { memo } from "react"

type NotesProps = {
  asks: PortalBoardAsk[]
  words: PortalBoardWord[]
  /** 先不要改的字 */
  holds: PortalBoard["holds"]
  /** 運營沒寫、我們先定的 */
  decided: string[]
}

/** 圖下方的短清單：還沒決定的 → 先不要改的 → 我們先定的，一件一句 */
const Notes = memo(({ asks, words, holds, decided }: NotesProps) => {
  if (!asks.length && !holds.length && !decided.length) return null

  /** 一題問到圖上的哪幾個字 */
  const getAskWords = (rows: PortalBoardAsk["rows"]) =>
    words.flatMap(({ row, now, cases = [] }) => [
      ...(row !== undefined && rows.includes(row) ? [now] : []),
      ...cases.filter(({ when }) => rows.includes(when)).map((it) => it.now),
    ])

  /** 先不要改的原因，好幾個字同一個原因的只寫一次 */
  const reasons = [...new Set(holds.map(({ hold = "" }) => hold))]

  return (
    <ul className={styles.notes}>
      {/* 還沒決定的：哪幾個字 → 在問什麼 → 是哪一題 */}
      {asks.map(({ link, rows }) => (
        <PeekHost key={`${link.no}-${link.row}`} isItem>
          <li className="notes-row">
            <i className="notes-tag notes-tag--pending">
              {PORTAL_PENDING_LABELS.ask}
            </i>
            <div>
              {rows.length > 0 && (
                <b className="notes-word">
                  {[...new Set(getAskWords(rows))].join("、")}
                </b>
              )}
              {link.text}
              <PeekLink target={toSpecTarget(link.no, link.row)}>
                <b>{link.no}</b>
                {getPortalAskName(link)}
              </PeekLink>
            </div>
          </li>
        </PeekHost>
      ))}

      {/* 先不要改的：哪幾個字 → 為什麼 */}
      {reasons.map((reason) => (
        <li key={reason} className="notes-row">
          <i className="notes-tag notes-tag--pending">
            {PORTAL_PENDING_LABELS.hold}
          </i>
          <div>
            <b className="notes-word">
              {holds
                .filter(({ hold }) => hold === reason)
                .map(({ now, after }) => now || after)
                .join("、")}
            </b>
            <Rich text={reason} />
          </div>
        </li>
      ))}

      {/* 運營沒寫、我們先定的 */}
      {decided.map((text) => (
        <li key={text} className="notes-row">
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
