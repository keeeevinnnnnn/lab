import { SPEC_DECK_DENSE_FROM, SPEC_DECK_ROW_MAX } from "../../constants"
import type { SpecDeckZone } from "../../types"
import styles from "./index.module.scss"
import useHoverPick from "./useHoverPick"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, useLayoutEffect, useRef, useState } from "react"

type ListProps = {
  zones: SpecDeckZone[]
  /** 選到哪一章，沒有就是總覽 */
  pickedNo?: string
  /** 第一次打開，播開頁的動畫 */
  isFresh: boolean
  /** 選某一章，沒有就是總覽 */
  onPick: (no?: string) => void
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 章節清單：總覽 → 每一類的每一章 */
const List = memo(({ zones, pickedNo, isFresh, onPick, onOpen }: ListProps) => {
  const listRef = useRef<HTMLDivElement>(null)
  /** 選中的那道光在哪、多高 */
  const [bed, setBed] = useState({ top: 0, height: 0 })
  /** 章多到要捲 */
  const [isLong, setIsLong] = useState(false)
  const { onMove, onEnter, onLeave } = useHoverPick(onPick)

  // 換了一章或清單縮放了 → 重量選中的那道光
  useLayoutEffect(() => {
    const list = listRef.current
    const row = list?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!list || !row) return
    const fit = () => {
      setBed({ top: row.offsetTop, height: row.offsetHeight })
      setIsLong(list.scrollHeight > list.clientHeight + 2)
    }
    fit()
    // 不是滑鼠選的才捲進來，不然清單會在滑鼠底下一直跑
    if (!row.matches(":hover")) row.scrollIntoView({ block: "nearest" })
    const observer = new ResizeObserver(fit)
    observer.observe(list)
    return () => observer.disconnect()
  }, [pickedNo])

  const total = zones.reduce((sum, { chapters }) => sum + chapters.length, 0)

  const handleAll = useMemoizedFn(() => onPick(undefined))

  return (
    <div className={styles.deckList}>
      <nav
        className={clsx(
          "deckList-nav",
          isFresh && "deckList-nav--fresh",
          total > SPEC_DECK_DENSE_FROM && "deckList-nav--dense",
        )}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div
          ref={listRef}
          className={clsx("deckList-rows", isLong && "deckList-rows--long")}
        >
          {/* 選中的那道光 */}
          <i
            className="deckList-bed"
            style={{
              height: bed.height,
              transform: `translateY(${bed.top}px)`,
            }}
          />
          {/* 總覽 */}
          <button
            type="button"
            className="deckList-row deckList-row--all"
            aria-current={!pickedNo}
            onPointerEnter={onEnter}
            onClick={handleAll}
          >
            <b className="deckList-name">這次改什麼</b>
          </button>
          {/* 每一章 */}
          {zones.flatMap(({ chapters }) =>
            chapters.map(({ no, title, items, stop }, i) => (
              <button
                key={no}
                type="button"
                className={clsx(
                  "deckList-row",
                  i === 0 && "deckList-row--first",
                )}
                title={title.length > SPEC_DECK_ROW_MAX ? title : undefined}
                aria-current={no === pickedNo}
                onPointerEnter={(event) => onEnter(event, no)}
                onFocus={() => onPick(no)}
                onClick={() => items[0] && onOpen(items[0].no)}
              >
                <em>{no}</em>
                <b className="deckList-name">
                  <span>{title}</span>
                  {/* 先別動 */}
                  {stop && <i aria-label={`先別動，${stop}`} />}
                </b>
              </button>
            )),
          )}
        </div>
      </nav>
    </div>
  )
})

List.displayName = "List"

export default List
