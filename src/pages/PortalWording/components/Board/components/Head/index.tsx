import {
  PORTAL_DONE_LABEL,
  PORTAL_LANGS_AFTER,
  PORTAL_MARKED_LABEL,
} from "../../../../constants"
import { setPortalView, usePortalView } from "../../../../view"
import { useBoard } from "../../boardContext"
import styles from "./index.module.scss"
import ShotTag from "@/components/SpecPage/components/ShotTag"
import { memo } from "react"

/** 動手前要知道的有幾件：實心點是要先等別人的，空心點是還要問的；都沒有就不顯示 */
const Legend = memo(() => {
  const { counts } = useBoard()
  const { stops, asks } = counts

  return (
    <>
      {stops > 0 && (
        <span className="head-wait">
          <i />
          要先等 {stops}
        </span>
      )}
      {asks > 0 && (
        <span className="head-wait">
          <i className="is-ask" />
          先照改，還要問 {asks}
        </span>
      )}
    </>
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

/** 同一個位置換著看兩面：要改的字、改完的樣子 */
const Sides = memo(() => {
  const { side } = usePortalView()

  return (
    <span className="head-sides" role="group" aria-label="看哪一面">
      <button
        type="button"
        className="head-side"
        aria-pressed={side === "mark"}
        onClick={() => setPortalView({ side: "mark" })}
      >
        <ShotTag tone="mark" label={PORTAL_MARKED_LABEL} isLarge />
      </button>
      <button
        type="button"
        className="head-side"
        aria-pressed={side === "done"}
        onClick={() => setPortalView({ side: "done" })}
      >
        <ShotTag tone="done" label={PORTAL_DONE_LABEL} isLarge />
      </button>
    </span>
  )
})

Sides.displayName = "Sides"

type HeadProps = {
  /** 兩面在同一個位置換著看，標籤就是切換鈕 */
  hasSides?: boolean
}

/** 每一張圖的抬頭：這一張是什麼 → 接在標籤後面的幾句 → 切語言看 */
const Head = memo(({ hasSides = false }: HeadProps) => {
  /** 畫的是哪一張 & 接在標籤後面的 */
  const { isDone, note, hasLate } = useBoard()

  // 左右並排時的改完的樣子
  if (isDone && !hasSides)
    return (
      <div className={styles.head}>
        <ShotTag tone="done" label={PORTAL_DONE_LABEL} isLarge />
        {/* 先維持舊的：有才顯示 */}
        {hasLate && (
          <span className="head-tail">
            <span className="head-wait">
              <i />
              先維持舊的
            </span>
          </span>
        )}
        <Langs />
      </div>
    )

  return (
    <div className={styles.head}>
      {hasSides ? (
        <Sides />
      ) : (
        <ShotTag tone="mark" label={PORTAL_MARKED_LABEL} isLarge />
      )}
      {/* 接在標籤後面的幾句，都沒有就不顯示；換著看時兩面寫一樣的 */}
      <span className="head-tail">
        {/* 表格可以往右捲：右邊還有欄位才顯示 */}
        <span className="head-more">表格可以往右捲</span>
        {/* 從哪裡進來、哪一個頁籤：有寫才顯示 */}
        {note && <span className="head-note">{note}</span>}
        <Legend />
      </span>
      {isDone && <Langs />}
    </div>
  )
})

Head.displayName = "Head"

export default Head
