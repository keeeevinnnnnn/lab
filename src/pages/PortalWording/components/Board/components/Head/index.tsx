import {
  PORTAL_DONE_LABEL,
  PORTAL_LANGS_AFTER,
  PORTAL_MARKED_LABEL,
} from "../../../../constants"
import { useBoard } from "../../boardContext"
import styles from "./index.module.scss"
import ShotTag from "@/components/SpecPage/components/ShotTag"
import { memo } from "react"

/** 動手前要知道的有幾件：實心點是要先等別人的，空心點是還要問的 */
const Legend = memo(() => {
  const { counts } = useBoard()
  const { stops, asks, orders } = counts

  if (stops + asks === 0)
    return (
      <span className="head-legend head-legend--clear">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3.5 8.5l3 3l6-7" />
        </svg>
        不用等別人{orders > 0 && `，${orders} 筆有先後`}
      </span>
    )

  return (
    <span className="head-legend">
      {stops > 0 && (
        <span>
          <i />
          要先等 {stops}
        </span>
      )}
      {asks > 0 && (
        <span>
          <i className="is-ask" />
          先照改，還要問 {asks}
        </span>
      )}
    </span>
  )
})

Legend.displayName = "Legend"

/** 改完的樣子切四種語言看 */
const Langs = memo(() => {
  const { lang, onLang } = useBoard()

  return (
    <span
      className="head-langs"
      role="group"
      aria-label="改完的樣子看哪一種語言"
    >
      <i style={{ transform: `translateX(${lang * 100}%)` }} />
      {PORTAL_LANGS_AFTER.map((name, i) => (
        <button
          key={name}
          type="button"
          aria-pressed={lang === i}
          onClick={() => onLang(i)}
        >
          {name}
        </button>
      ))}
    </span>
  )
})

Langs.displayName = "Langs"

type HeadProps = {
  /** 要改的字那一張，是誰登入看到的 */
  viewer?: string
}

/** 每一張圖的抬頭：這一張是什麼 → 要先知道的一句 → 動手前有幾件事，或切語言看 */
const Head = memo(({ viewer }: HeadProps) => {
  /** 畫的是哪一張 & 看哪一種語言 */
  const { isDone, lang, lateWords, hiddenCount } = useBoard()

  /** 改完的樣子要先知道的幾句 */
  const notes = [
    lateWords.length > 0 && `第一次上線還是舊的：${lateWords.join("、")}`,
    hiddenCount > 0 && `另有 ${hiddenCount} 處圖上看不到，寫在上面`,
    lang > 0 && "淡藍底的是這次改的字",
  ].filter(Boolean)

  return (
    <div className={styles.head}>
      <ShotTag
        tone={isDone ? "done" : "mark"}
        label={isDone ? PORTAL_DONE_LABEL : PORTAL_MARKED_LABEL}
      />
      {/* 表格可以往右捲：右邊還有欄位才顯示 */}
      <span className="head-more">表格可以往右捲</span>
      {/* 要改的字：誰登入看到的，有寫才顯示 */}
      {!isDone && viewer && <span>{viewer}看到的畫面</span>}
      {/* 改完的樣子：要先知道的幾句，有才顯示 */}
      {isDone && notes.length > 0 && (
        <span>
          {lateWords.length > 0 && <i className="head-late" />}
          {notes.join("；")}
        </span>
      )}
      {isDone ? <Langs /> : <Legend />}
    </div>
  )
})

Head.displayName = "Head"

export default Head
