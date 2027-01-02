import { PORTAL_PAIRED_KINDS } from "../../constants"
import type { PortalBoard, PortalBoardAsk, PortalDetail } from "../../types"
import { setPortalView, usePortalView } from "../../view"
import { BOARD_LANG_SWAP, BOARD_LANG_SWAP_TIMING } from "./animations"
import type { BoardHead } from "./boardContext"
import Detail from "./components/Detail"
import Frame from "./components/Frame"
import Pair from "./components/Pair"
import Zone from "./components/Zone"
import styles from "./index.module.scss"
import useBoardMore from "./useBoardMore"
import { useMemoizedFn, useUpdateLayoutEffect } from "ahooks"
import clsx from "clsx"
import { memo, useMemo, useRef, type PointerEvent, type UIEvent } from "react"

type BoardProps = {
  board: PortalBoard
  /** 圖上看不到的細節 */
  detail: PortalDetail
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
}

/** 一節的示意圖：列表在同一個位置換著看兩面，圖上看不到的細節接在要改的字下面 */
const Board = memo(({ board, detail, asks }: BoardProps) => {
  /** 正在看哪一面 & 改完的樣子看哪一種語言 */
  const { side, lang } = usePortalView()
  /** 換語言之前，改完的樣子上每個字寫什麼 */
  const beforeRef = useRef(new Map<Element, string | null>())
  /** 一節的最外層 & 重量寬表右邊還有沒有欄位 */
  const { ref, markMore } = useBoardMore(lang)

  // 換了語言 → 只有換掉的字亮一下
  useUpdateLayoutEffect(() => {
    beforeRef.current.forEach((text, el) => {
      if (el.textContent !== text)
        el.animate(BOARD_LANG_SWAP, BOARD_LANG_SWAP_TIMING)
    })
  }, [lang])

  const { shots, isStacked, note } = board
  /** 列表與選單 */
  const singles = shots.filter(
    ({ kind }) => !PORTAL_PAIRED_KINDS.includes(kind),
  )
  /** 左右各畫一張的 */
  const pairs = shots.filter(({ kind }) => PORTAL_PAIRED_KINDS.includes(kind))

  /** 換一種語言 → 先記下現在的字，換好再比 */
  const handleLang = useMemoizedFn((next: number) => {
    const words = ref.current?.querySelectorAll(".board-done") ?? []
    beforeRef.current = new Map(
      [...words].map((el) => [el, el.textContent] as const),
    )
    setPortalView({ lang: next })
  })

  /** 每一張圖的抬頭要寫的 */
  const head = useMemo<BoardHead>(
    () => ({
      lang,
      onLang: handleLang,
      note,
      hasLate: detail.stops.some(({ words }) => words.length > 0),
      counts: { stops: detail.stops.length, asks: asks.length },
    }),
    [lang, handleLang, note, detail, asks],
  )
  const zone = { board, asks, head }

  /** 滑過要改的字 → 改完的樣子上同一個字亮起來，滑開就滅 */
  const handleHover = useMemoizedFn((event: PointerEvent<HTMLDivElement>) => {
    const { target, type, currentTarget } = event
    /** 是不是這一節自己的圖，打開的說明裡可能有別節的 */
    const isOwn = (el: Element) => el.closest("[data-board]") === currentTarget
    const word =
      type === "pointerover" && target instanceof Element && isOwn(target)
        ? target.closest<HTMLElement>(".board-pair[data-word]")?.dataset.word
        : undefined
    currentTarget
      .querySelectorAll<HTMLElement>(".board-done[data-word]")
      .forEach((el) => {
        const isHot = !!word && el.dataset.word === word && isOwn(el)
        el.toggleAttribute("data-hot", isHot)
      })
  })

  /** 左右捲其中一張寬表 → 另一張捲到同一個位置 */
  const handleScroll = useMemoizedFn((event: UIEvent<HTMLDivElement>) => {
    const { target, currentTarget } = event
    // 打開的說明裡也可能有別節的圖，不跟著捲
    if (
      !(target instanceof HTMLElement) ||
      target.closest("[data-board]") !== currentTarget
    )
      return
    currentTarget.querySelectorAll(".screenShot-scroll").forEach((el) => {
      if (el.closest("[data-board]") === currentTarget)
        el.scrollLeft = target.scrollLeft
    })
    markMore()
  })

  /** 圖上看不到的細節，接在要改的字下面 */
  const details = <Detail detail={detail} asks={asks} />

  return (
    <div
      ref={ref}
      className={clsx(styles.board, isStacked && styles[side])}
      data-board
      onScrollCapture={handleScroll}
      onPointerOver={handleHover}
      onPointerLeave={handleHover}
    >
      {/* 列表與選單：有才顯示 */}
      {singles.length > 0 && (
        <Zone {...zone}>
          <Frame board={board} shots={singles}>
            {details}
          </Frame>
          {/* 改完的樣子：列表才另外畫一張，跟要改的字疊在同一個位置 */}
          {isStacked && (
            <div className="board-below">
              <Zone {...zone} isDone>
                <Frame board={board} shots={singles} />
              </Zone>
            </div>
          )}
        </Zone>
      )}

      {/* 彈窗、表單、登入頁：有才顯示；同一節有列表的，細節已經寫在列表下面 */}
      {pairs.length > 0 && (
        <div className="board-stage">
          {pairs.map((shot, i) => (
            <Zone key={i} {...zone}>
              <Pair shot={shot} />
            </Zone>
          ))}
          {!singles.length && details}
        </div>
      )}
    </div>
  )
})

Board.displayName = "Board"

export default Board
