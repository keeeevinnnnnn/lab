import { PORTAL_PAIRED_KINDS } from "../../constants"
import type { PortalBoard, PortalBoardAsk } from "../../types"
import Frame from "./components/Frame"
import Pair from "./components/Pair"
import Strips from "./components/Strips"
import Zone from "./components/Zone"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import { memo, type UIEvent } from "react"

type BoardProps = {
  board: PortalBoard
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
}

/** 一節的示意圖：拿來查的畫一張或上下兩張，要填寫或按確定的左右各一張 */
const Board = memo(({ board, asks }: BoardProps) => {
  const { shots, strips, isStacked } = board
  /** 列表與選單 */
  const singles = shots.filter(
    ({ kind }) => !PORTAL_PAIRED_KINDS.includes(kind),
  )
  /** 左右各畫一張的 */
  const pairs = shots.filter(({ kind }) => PORTAL_PAIRED_KINDS.includes(kind))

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
  })

  return (
    <div className={styles.board} data-board onScrollCapture={handleScroll}>
      {/* 列表與選單：有才顯示 */}
      {singles.length > 0 && (
        <Zone
          board={board}
          asks={asks}
          below={
            isStacked && (
              <div className="board-below">
                <Zone board={board} asks={asks} isDone>
                  <Frame board={board} shots={singles} />
                </Zone>
              </div>
            )
          }
        >
          <Frame board={board} shots={singles} />
        </Zone>
      )}

      {/* 彈窗、表單、登入頁：有才顯示 */}
      {pairs.map((shot, i) => (
        <Zone key={i} board={board} asks={asks}>
          <Pair shot={shot} />
        </Zone>
      ))}

      {/* 圖上看不到的字：沒有列表的小節才放在這裡，列表的跟著圖 */}
      {!singles.length && strips.length > 0 && (
        <Zone board={board} asks={asks}>
          <div className="board-frame">
            <Strips strips={strips} />
          </div>
        </Zone>
      )}
    </div>
  )
})

Board.displayName = "Board"

export default Board
