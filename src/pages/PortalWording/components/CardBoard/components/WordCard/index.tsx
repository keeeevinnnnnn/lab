import { getPortalCardRows } from "../../../../cardRows"
import {
  getPortalAskName,
  PORTAL_ASK_LABEL,
  PORTAL_HOLD_LABEL,
  PORTAL_LOCAL_LANGS,
  PORTAL_NONE,
} from "../../../../constants"
import type {
  PortalBoardAsk,
  PortalBoardWord,
  PortalCardRow,
} from "../../../../types"
import AskLink from "../../../AskLink"
import Sources from "../Sources"
import styles from "./index.module.scss"
import GoLink from "@/components/SpecPage/components/GoLink"
import { PeekRows } from "@/components/SpecPage/components/PeekContent"
import Rich from "@/components/SpecPage/components/Rich"
import { getSpecIndexKey } from "@/components/SpecPage/constants"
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

/** 點開的一個字：四種語言與改哪裡，電腦版、手機版、每一種情況各一列 → 等回覆的整題 */
const WordCard = memo(({ word, asks }: WordCardProps) => {
  /** 整份內容的索引 */
  const { index } = useSpec()

  /** 面板裡的每一列 */
  const rows = getPortalCardRows(word, asks)
  /** 不只一列才要寫每一列是什麼 */
  const hasLabel = rows.some(({ label }) => label)
  /** 這個字在等哪幾題 */
  const links = [...new Set(rows.flatMap((row) => row.asks ?? []))]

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

      {/* 除了換字還要動什麼：有寫才顯示 */}
      {word.more && (
        <div className="wordCard-more">
          <b>不只換字</b>
          <div>
            <Rich text={word.more} />
          </div>
        </div>
      )}

      {/* 要先等誰做完：有寫才顯示 */}
      {word.wait && (
        <div className="wordCard-more">
          <b>{word.wait.label}</b>
          <div>
            <Rich text={word.wait.text} />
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
