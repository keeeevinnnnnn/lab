import { getPortalCardRows } from "../../../../cardRows"
import {
  getPortalAskName,
  PORTAL_ASK_LABEL,
  PORTAL_CONTENTS_LABEL,
  PORTAL_HOLD_LABEL,
  PORTAL_LOCAL_LANGS,
  PORTAL_MORES_LABEL,
  PORTAL_NONE,
} from "../../../../constants"
import type {
  PortalBoardAsk,
  PortalBoardWord,
  PortalCardRow,
} from "../../../../types"
import { findPortalAsk } from "../../../../wordState"
import AskLink from "../../../AskLink"
import Sources from "../Sources"
import styles from "./index.module.scss"
import GoLink from "@/components/SpecPage/components/GoLink"
import { PeekRows } from "@/components/SpecPage/components/PeekContent"
import PeekLink from "@/components/SpecPage/components/PeekLink"
import Rich from "@/components/SpecPage/components/Rich"
import { getSpecIndexKey, toSpecTarget } from "@/components/SpecPage/constants"
import { useSpec } from "@/components/SpecPage/context"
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
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
}

/** 點開的一個字：四種語言與改哪裡，欄名與每一種情況各一列 → 等回覆的整題 */
const WordCard = memo(({ word, asks }: WordCardProps) => {
  /** 整份內容的索引 */
  const { index } = useSpec()

  /** 面板裡的每一列 */
  const rows = getPortalCardRows(word, asks)
  /** 不只一列才要寫每一列是什麼 */
  const hasLabel = rows.some(({ label }) => label)
  /** 這個字在等哪幾題 */
  const links = [...new Set(rows.flatMap((row) => row.asks ?? []))]
  /** 問到這個字的那一題 */
  const ask = findPortalAsk(asks, word.after)
  /** 表格以外要知道的；要問的那一題已經講了裝的是什麼 */
  const notes = [
    { label: PORTAL_MORES_LABEL, text: word.more },
    { label: word.wait?.label ?? "", text: word.wait?.text },
    { label: PORTAL_CONTENTS_LABEL, text: ask ? undefined : word.content },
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
              {/* 改哪裡：先不要改的寫等哪一題 */}
              <td>
                {row.isHold && (
                  <AskLink label={PORTAL_HOLD_LABEL}>
                    {row.asks?.map((ask) => getPortalAskName(ask)).join("、")}
                  </AskLink>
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

      {/* 先照改、還要問誰：有問到才顯示，先不要改的下面會帶出整題 */}
      {ask && !word.isHold && (
        <div className="wordCard-more">
          <b>{ask.brief.who}</b>
          <div>
            {ask.brief.text}{" "}
            <PeekLink target={toSpecTarget(ask.link.no, ask.link.row)}>
              {getPortalAskName(ask.link)}
            </PeekLink>
          </div>
        </div>
      )}

      {/* 等回覆的整題：問什麼、怎麼選 */}
      {links.map((ask) => (
        <div key={`${ask.no}-${ask.row}`} className="wordCard-ask">
          <div className="wordCard-askHead">
            <AskLink label={PORTAL_ASK_LABEL}>
              <b>{getPortalAskName(ask)}</b>
            </AskLink>
            <GoLink no={ask.no} row={ask.row}>
              到 {ask.no}
            </GoLink>
          </div>
          <PeekRows
            quotes={index?.quotes.get(getSpecIndexKey(ask.no, ask.row)) ?? []}
          />
        </div>
      ))}
    </div>
  )
})

WordCard.displayName = "WordCard"

export default WordCard
