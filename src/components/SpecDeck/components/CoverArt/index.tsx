import { SPEC_DECK_SHEET_WIDTH } from "../../constants"
import type { SpecDeckChapter, SpecDeckThumb } from "../../types"
import CoverScenes from "../CoverScenes"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo, type ReactNode } from "react"

type CoverArtProps = {
  chapter: SpecDeckChapter
  thumb?: SpecDeckThumb
  renderScreen?: (scene: string) => ReactNode
}

/** 大畫面上的一章：前幾節的縮圖，其次示意畫面，都沒有就放內容的前幾列 */
const CoverArt = memo(({ chapter, thumb, renderScreen }: CoverArtProps) => {
  const { shots, rows, items } = chapter
  const boards = shots.flatMap((shot) => ("board" in shot ? shot.board : []))
  const scenes = shots.flatMap((shot) => ("scene" in shot ? shot.scene : []))

  /** 內容的前幾列，連內容都沒有就列出每一節的名稱 */
  const list = (
    <div className={styles.coverArt}>
      {(rows.length > 0 ? rows : items.map(({ no, title }) => [no, title])).map(
        ([first = "", second], i) => (
          <div key={i} className="coverArt-row">
            {second !== undefined && <span>{first}</span>}
            <b>{second ?? first}</b>
          </div>
        ),
      )}
    </div>
  )

  if (thumb && boards.length > 0) {
    /** 每一張照多寬畫 */
    const widths = boards.map((no) => thumb.getWidth(no) ?? 0)
    return (
      <div
        className={clsx(
          styles.sheet,
          Math.max(...widths) < SPEC_DECK_SHEET_WIDTH && styles.narrow,
        )}
      >
        {boards.map((no, i) => (
          <div key={no} style={{ width: widths[i] }}>
            {thumb.render(no, true)}
          </div>
        ))}
      </div>
    )
  }

  if (renderScreen && scenes.length > 0)
    return (
      <CoverScenes
        scenes={scenes}
        renderScreen={renderScreen}
        fallback={list}
      />
    )

  return list
})

CoverArt.displayName = "CoverArt"

export default CoverArt
