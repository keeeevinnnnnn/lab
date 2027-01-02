import { SPEC_DECK_INERT } from "../../constants"
import type { SpecDeckChapter, SpecDeckThumb } from "../../types"
import useDeckReady from "../../useDeckReady"
import CoverArt from "../CoverArt"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, useMemo, type ReactNode } from "react"

type CoverProps = {
  chapters: SpecDeckChapter[]
  /** 總覽時放哪一章 */
  cover: SpecDeckChapter
  /** 現在放的是哪一章 */
  shown: SpecDeckChapter
  /** 第一次打開，播開頁的動畫 */
  isFresh: boolean
  thumb?: SpecDeckThumb
  renderScreen?: (scene: string) => ReactNode
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 首頁的大畫面：一章一層疊著，選到哪一章就亮哪一層，點了打開那一章 */
const Cover = memo(
  ({
    chapters,
    cover,
    shown,
    isFresh,
    thumb,
    renderScreen,
    onOpen,
  }: CoverProps) => {
    /** 可以畫到第幾章 */
    const readyCount = useDeckReady(chapters.length)
    /** 畫的順序：總覽放的那一章最先 */
    const layers = useMemo(
      () => [cover, ...chapters.filter((chapter) => chapter !== cover)],
      [cover, chapters],
    )

    const handleOpen = useMemoizedFn(
      () => shown.items[0] && onOpen(shown.items[0].no),
    )

    return (
      <div className={styles.deckCover}>
        <div
          className={clsx(
            "deckCover-screen",
            isFresh && "deckCover-screen--fresh",
          )}
          data-cover={shown.no}
        >
          {/* 每一章一層 */}
          <div
            className="deckCover-art"
            data-cover-art
            aria-hidden
            {...SPEC_DECK_INERT}
          >
            {layers.map((chapter, i) => {
              const isShown = chapter === shown
              if (i >= readyCount && !isShown) return null
              return (
                <div
                  key={chapter.no}
                  className="deckCover-layer"
                  data-on={isShown || undefined}
                >
                  <CoverArt
                    chapter={chapter}
                    thumb={thumb}
                    renderScreen={renderScreen}
                  />
                </div>
              )
            })}
          </div>
          {/* 玻璃邊緣的光 */}
          <i className="deckCover-rim" />
          {/* 整塊都點得到 */}
          <button
            type="button"
            className="deckCover-hit"
            aria-label={`打開 ${shown.title}`}
            onClick={handleOpen}
          />
        </div>
      </div>
    )
  },
)

Cover.displayName = "Cover"

export default Cover
