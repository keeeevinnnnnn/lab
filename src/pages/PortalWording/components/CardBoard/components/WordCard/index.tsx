import {
  PORTAL_LANGS_AFTER,
  PORTAL_LOCAL_LANGS,
  PORTAL_NONE,
  PORTAL_PENDING_LABELS,
} from "../../../../constants"
import type { PortalBoardCase, PortalBoardWord } from "../../../../types"
import Sources from "../Sources"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { Fragment, memo } from "react"

type ChangeProps = {
  now: string
  /** 沒寫就是還沒決定 */
  after?: string
}

/** 舊字 → 新字；沒變的與還沒決定的只寫現在的字 */
const Change = memo(({ now, after }: ChangeProps) =>
  after === undefined || after === now ? (
    now
  ) : (
    <>
      {now && <s>{now}</s>} <mark>{after || "拿掉"}</mark>
    </>
  ),
)

Change.displayName = "Change"

type CasesProps = {
  cases: PortalBoardCase[]
}

/** 什麼情況顯示什麼：格子裡的字也要翻的，接著列三種譯文 */
const Cases = memo(({ cases }: CasesProps) => {
  /** 有沒有譯文要列 */
  const hasLocals = cases.some(({ after, locals }) =>
    locals.some((local) => local !== after),
  )

  return (
    <table className={clsx("wordCard-cases", hasLocals && "is-wide")}>
      {hasLocals && (
        <thead>
          <tr>
            <th aria-label="什麼情況" />
            {PORTAL_LANGS_AFTER.map((lang) => (
              <th key={lang}>{lang}</th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {cases.map(({ when, now, after, note, locals }) => {
          /** 還沒決定的，加上運營寫了什麼 */
          const pending = after === undefined && (
            <>
              <i className="wordCard-pending">{PORTAL_PENDING_LABELS.ask}</i>
              {note}
            </>
          )

          return (
            <tr key={when}>
              <th scope="row">{when}</th>
              <td>
                <Change now={now} after={after} />
                {!hasLocals && pending}
              </td>
              {hasLocals &&
                (after === undefined || after === now ? (
                  <td colSpan={PORTAL_LOCAL_LANGS.length}>
                    {pending || (
                      <span className="wordCard-same">
                        英文不變，這次沒有新譯文
                      </span>
                    )}
                  </td>
                ) : (
                  PORTAL_LOCAL_LANGS.map((lang, i) => (
                    <td key={lang}>{locals[i] ?? "—"}</td>
                  ))
                ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
})

Cases.displayName = "Cases"

type WordCardProps = {
  word: PortalBoardWord
}

/** 點開的一個字：四種語言 → 什麼情況顯示什麼 → 為什麼先不改、改哪裡、手機版、一起變、留意，沒有的不出現 */
const WordCard = memo(({ word }: WordCardProps) => {
  const { now, after, locals, sources, cases, hold, phone, also, note } = word
  /** 還有題目沒回的字 */
  const isAsked = word.pending === "ask"

  /** 旁邊要知道的事，有寫的才列 */
  const facts = [
    { name: "先不要改", content: hold && <Rich text={hold} /> },
    {
      name: "改哪裡",
      content: sources.length > 0 && <Sources sources={sources} />,
    },
    {
      name: "手機版",
      content: phone.length > 0 && (
        <>
          存的是另一筆字，要一起換
          {phone.map(({ place, now, sources }, i) => (
            <div key={i}>
              {place}：{now}
              <Sources sources={sources} />
            </div>
          ))}
        </>
      ),
    },
    { name: "一起變", content: also && <Rich text={also} /> },
    { name: "留意", content: note && <Rich text={note} /> },
  ].filter(({ content }) => content)

  return (
    <div className={styles.wordCard}>
      {/* 四種語言：名稱有改才列 */}
      {now !== after && (
        <dl className="wordCard-langs">
          <dt>English</dt>
          <dd>
            {isAsked ? (
              <>
                {now || PORTAL_NONE}
                <i className="wordCard-pending wordCard-pending--inline">
                  {PORTAL_PENDING_LABELS.ask}
                </i>
                運營寫 {after}
              </>
            ) : (
              <Change now={now} after={after} />
            )}
          </dd>
          {locals.map((local, i) => (
            <Fragment key={i}>
              <dt>{PORTAL_LOCAL_LANGS[i]}</dt>
              <dd>{local}</dd>
            </Fragment>
          ))}
        </dl>
      )}

      {cases && <Cases cases={cases} />}

      {/* 旁邊要知道的事 */}
      {facts.length > 0 && (
        <dl className="wordCard-facts">
          {facts.map(({ name, content }) => (
            <Fragment key={name}>
              <dt>{name}</dt>
              <dd>{content}</dd>
            </Fragment>
          ))}
        </dl>
      )}
    </div>
  )
})

WordCard.displayName = "WordCard"

export default WordCard
