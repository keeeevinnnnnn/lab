import {
  getPortalAskName,
  PORTAL_ASK_LABEL,
  PORTAL_HOLD_LABEL,
  PORTAL_NONE,
} from "../../../../constants"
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

/** 圖下方的短清單：待確認的 → 先不要改的 → 我們先定的，一件一句 */
const Notes = memo(({ asks, words, holds, decided }: NotesProps) => {
  /** 先不要改的字會自己寫等哪一題，整題都在問它們的不再列一次 */
  const listedAsks = asks.filter(
    ({ rows }) =>
      !rows.length ||
      rows.some(
        (row) => !holds.some(({ now }) => (now || PORTAL_NONE) === row),
      ),
  )

  if (!listedAsks.length && !holds.length && !decided.length) return null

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
      {/* 待確認的：哪幾個字 → 在問什麼 → 是哪一題 */}
      {listedAsks.map(({ link, rows }) => (
        <PeekHost key={`${link.no}-${link.row}`} isItem>
          <li className="notes-row">
            <i className="notes-tag notes-tag--pending">{PORTAL_ASK_LABEL}</i>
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
          <i className="notes-tag notes-tag--pending">{PORTAL_HOLD_LABEL}</i>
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
