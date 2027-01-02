import { getPortalCardRows } from "../../../../cardRows"
import {
  PORTAL_CONTENTS_LABEL,
  PORTAL_HOLD_LABEL,
  PORTAL_LOCAL_LANGS,
  PORTAL_MORES_LABEL,
  PORTAL_NONE,
} from "../../../../constants"
import type { PortalBoardWord, PortalCardRow } from "../../../../types"
import Sources from "../Sources"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo } from "react"

/** 這一列的英文：舊字 → 新字；沒變的、先不要改的只寫一個 */
const English = memo(({ now, after }: Pick<PortalCardRow, "now" | "after">) => {
  if (after === undefined || after === now) return <b>{now || PORTAL_NONE}</b>
  if (now === undefined) return after || "拿掉"

  return (
    <>
      {now && <s>{now}</s>} <mark>{after || "拿掉"}</mark>
    </>
  )
})

English.displayName = "English"

type WordCardProps = {
  word: PortalBoardWord
}

/** 點開的一個字：四種語言與改哪裡，欄名與每一種情況各一列 */
const WordCard = memo(({ word }: WordCardProps) => {
  /** 面板裡的每一列 */
  const rows = getPortalCardRows(word)
  /** 不只一列才要寫每一列是什麼 */
  const hasLabel = rows.some(({ label }) => label)
  /** 表格以外要知道的 */
  const notes = [
    { label: PORTAL_MORES_LABEL, text: word.more },
    { label: word.wait?.label ?? "", text: word.wait?.text },
    { label: PORTAL_CONTENTS_LABEL, text: word.content },
  ].flatMap(({ label, text }) => (text ? { label, text } : []))

  return (
    <div className={styles.wordCard}>
      <table>
        <thead>
          <tr>
            {hasLabel && <th className="wordCard-label" aria-label="哪一個" />}
            <th className="wordCard-english">English</th>
            {PORTAL_LOCAL_LANGS.map((lang) => (
              <th key={lang}>{lang}</th>
            ))}
            <th className="wordCard-where">改哪裡</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className={clsx(row.isLater && "is-later")}>
              {hasLabel && <th scope="row">{row.label}</th>}
              <td>
                <English now={row.now} after={row.after} />
              </td>
              {/* 三種譯文：沒有要翻的合成一格 */}
              {row.locals.length ? (
                PORTAL_LOCAL_LANGS.map((lang, i) => (
                  <td key={lang}>{row.locals[i]}</td>
                ))
              ) : (
                <td colSpan={PORTAL_LOCAL_LANGS.length} className="is-rest">
                  {row.rest}
                </td>
              )}
              {/* 改哪裡：先不要改的只放標籤 */}
              <td>
                {row.isHold && (
                  <i className="wordCard-hold">{PORTAL_HOLD_LABEL}</i>
                )}
                <Sources sources={row.sources} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 不只換字 → 要先等誰 → 裝的是什麼：有寫才顯示 */}
      {notes.map(({ label, text }) => (
        <div key={label} className="wordCard-more">
          <b>{label}</b>
          <div>
            <Rich text={text} />
          </div>
        </div>
      ))}
    </div>
  )
})

WordCard.displayName = "WordCard"

export default WordCard
