import { getSpecDeckName } from "../../chapters"
import type { SpecDeckPage, SpecDeckThumb } from "../../types"
import Tile from "../Tile"
import styles from "./index.module.scss"
import { getChildCenterScrollLeft } from "@/utils/scrollChildToCenter"
import clsx from "clsx"
import { memo, useLayoutEffect, useMemo, useRef } from "react"

type StripProps = {
  /** 照順序排成一條的每一頁 */
  pages: SpecDeckPage[]
  /** 正在看的那一頁 */
  page: SpecDeckPage
  thumb?: SpecDeckThumb
  /** 哪幾節先別動 */
  isStopNo?: (no: string) => boolean
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 底部的小節卡：上一章 → 這一章的每一節 → 下一章 */
const Strip = memo(({ pages, page, thumb, isStopNo, onOpen }: StripProps) => {
  const tilesRef = useRef<HTMLDivElement>(null)

  /** 這一章的每一節 */
  const tiles = useMemo(
    () => pages.filter(({ section }) => section === page.section),
    [pages, page.section],
  )
  const index = tiles.indexOf(page)

  // 正在看的那一節捲到中間
  useLayoutEffect(() => {
    const box = tilesRef.current
    if (box) box.scrollLeft = getChildCenterScrollLeft(box, index)
  }, [index, tiles])

  /** 上一章的第一節 & 下一章的第一節 */
  const starts = pages.filter(
    ({ section }, i) => section !== pages[i - 1]?.section,
  )
  const at = starts.findIndex(({ section }) => section === page.section)
  const prev = starts[at - 1]
  const next = starts[at + 1]

  return (
    <nav
      className={styles.deckStrip}
      data-deck-part="strip"
      aria-label="這一章的小節"
    >
      {/* 上一章 */}
      {prev && (
        <button
          type="button"
          className="deckStrip-chapter"
          onClick={() => onOpen(prev.item.no)}
        >
          <span>‹ {prev.section.no}</span>
          {getSpecDeckName(prev.section.title)}
        </button>
      )}

      {/* 每一節：只有一節就不顯示 */}
      {tiles.length > 1 && (
        <div ref={tilesRef} className="deckStrip-tiles">
          {tiles.map(({ item }) => (
            <Tile
              key={item.no}
              no={item.no}
              title={getSpecDeckName(item.title)}
              isCurrent={item === page.item}
              isStop={isStopNo?.(item.no) ?? false}
              thumb={thumb}
              onOpen={onOpen}
            />
          ))}
        </div>
      )}

      {/* 下一章 */}
      {next && (
        <button
          type="button"
          className={clsx("deckStrip-chapter", "deckStrip-chapter--next")}
          onClick={() => onOpen(next.item.no)}
        >
          <span>{next.section.no} ›</span>
          {getSpecDeckName(next.section.title)}
        </button>
      )}
    </nav>
  )
})

Strip.displayName = "Strip"

export default Strip
