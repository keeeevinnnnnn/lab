import { PORTAL_PAIRED_KINDS } from "../../constants"
import type { PortalBoard, PortalBoardAsk, PortalDetail } from "../../types"
import type { BoardHead } from "./boardContext"
import Detail from "./components/Detail"
import Frame from "./components/Frame"
import Pair from "./components/Pair"
import Zone from "./components/Zone"
import styles from "./index.module.scss"
import useBoardMore from "./useBoardMore"
import { useMemoizedFn } from "ahooks"
import { memo, useMemo, useState, type UIEvent } from "react"

type BoardProps = {
  board: PortalBoard
  /** 圖上看不到的細節 */
  detail: PortalDetail
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
}

/** 一節的示意圖：要改的字與圖上看不到的細節在同一框，改完的樣子只有圖 */
const Board = memo(({ board, detail, asks }: BoardProps) => {
  /** 改完的樣子看哪一種語言，0 是 English */
  const [lang, setLang] = useState(0)
  /** 一節的最外層 & 重量寬表右邊還有沒有欄位 */
  const { ref, markMore } = useBoardMore()

  const { shots, isStacked } = board
  /** 列表與選單 */
  const singles = shots.filter(
    ({ kind }) => !PORTAL_PAIRED_KINDS.includes(kind),
  )
  /** 左右各畫一張的 */
  const pairs = shots.filter(({ kind }) => PORTAL_PAIRED_KINDS.includes(kind))
  /** 每一張圖的抬頭要寫的 */
  const head = useMemo<BoardHead>(
    () => ({
      lang,
      onLang: setLang,
      lateWords: detail.stops.flatMap(({ words }) => words),
      hiddenCount: isStacked ? detail.hiddenCount : 0,
      counts: {
        stops: detail.stops.length,
        asks: asks.length,
        orders: detail.orders.length,
      },
    }),
    [lang, detail, isStacked, asks],
  )
  const zone = { board, asks, head }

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
      className={styles.board}
      data-board
      onScrollCapture={handleScroll}
    >
      {/* 列表與選單：有才顯示 */}
      {singles.length > 0 && (
        <Zone {...zone}>
          <Frame board={board} shots={singles}>
            {details}
          </Frame>
          {/* 改完的樣子：列表才另外畫一張 */}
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
