import { PORTAL_OVERVIEW } from "../../overview"
import styles from "./index.module.scss"
import { useSpec } from "@/components/SpecPage/context"
import Spotlight from "@/components/Spotlight"
import { memo, type MouseEvent } from "react"

/** 開頭總覽：改什麼 → 什麼時候能開工 → 誰要做什麼，每一塊點了跳到那一章 */
const Overview = memo(() => {
  /** 跳到某個小節 */
  const { onJump } = useSpec()

  const { lead, langs, words, starts, roles, note } = PORTAL_OVERVIEW

  /** 點一塊 → 跳到那一章的開頭 */
  const handleGo = (event: MouseEvent<HTMLElement>, to: string) =>
    onJump(to, { el: event.currentTarget })

  return (
    <div className={styles.overview}>
      <p className="overview-lead">{lead}</p>

      {/* 改什麼：語言 & 英文用字 */}
      <div className="overview-changes">
        <button
          type="button"
          className="overview-card"
          onClick={(event) => handleGo(event, langs.to)}
        >
          <Spotlight />
          <span className="overview-cardHead">
            <b>{langs.title}</b>
            <span className="overview-go">{langs.chapter} ›</span>
          </span>
          <span className="overview-langs">
            {langs.now.map((name) => (
              <span key={name} className="overview-now">
                {name}
              </span>
            ))}
            <span className="overview-arrow">→</span>
            {/* 原本就有的那一種不標 */}
            {langs.after.map((name) => (
              <span
                key={name}
                className={
                  langs.now.includes(name) ? undefined : "overview-after"
                }
              >
                {name}
              </span>
            ))}
          </span>
        </button>

        <button
          type="button"
          className="overview-card"
          onClick={(event) => handleGo(event, words.to)}
        >
          <Spotlight />
          <span className="overview-cardHead">
            <b>{words.title}</b>
            <span className="overview-go">{words.chapter} ›</span>
          </span>
          <span className="overview-words">
            {words.pairs.map(([now, after]) => (
              <span key={now} className="overview-pair">
                <span className="overview-now">{now}</span>
                <span className="overview-arrow">→</span>
                <span className="overview-after">{after}</span>
              </span>
            ))}
          </span>
        </button>
      </div>

      {/* 什麼時候能開工：做什麼 → 現在能不能做 */}
      <div className="overview-starts">
        <span className="overview-who">{starts.title}</span>
        {starts.lines.map(({ text, when, to, isReady }) => (
          <button
            key={text}
            type="button"
            className="overview-line"
            onClick={(event) => handleGo(event, to)}
          >
            <b className="overview-startName">{text}</b>
            <span className={isReady ? "overview-ready" : "overview-wait"}>
              {when}
            </span>
            <span className="overview-go">›</span>
          </button>
        ))}
      </div>

      {/* 誰要做什麼 */}
      <div className="overview-roles">
        {roles.map((column, i) => (
          <div key={i} className="overview-column">
            {column.map(({ who, lines }) => (
              <div key={who} className="overview-role">
                <span className="overview-who">{who}</span>
                {lines.map(({ text, count, to }) => (
                  <button
                    key={text}
                    type="button"
                    className="overview-line"
                    onClick={(event) => handleGo(event, to)}
                  >
                    <span>{text}</span>
                    <b className="overview-count">{count}</b>
                    <span className="overview-go">›</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      <p className="overview-note">{note}</p>
    </div>
  )
})

Overview.displayName = "Overview"

export default Overview
