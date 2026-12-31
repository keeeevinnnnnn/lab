import { PORTAL_PAIRED_KINDS } from "../../constants"
import type { PortalBoard, PortalBoardAsk } from "../../types"
import Cell from "./components/Cell"
import Pair from "./components/Pair"
import Shot from "./components/Shot"
import Zone from "./components/Zone"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type BoardProps = {
  board: PortalBoard
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
}

/** 一節的示意圖：拿來查的畫一張，要填寫或按確定的左右各一張 */
const Board = memo(({ board, asks }: BoardProps) => {
  const { shots, strips } = board
  /** 只畫一張的 */
  const singles = shots.filter(
    ({ kind }) => !PORTAL_PAIRED_KINDS.includes(kind),
  )
  /** 左右各畫一張的 */
  const pairs = shots.filter(({ kind }) => PORTAL_PAIRED_KINDS.includes(kind))

  return (
    <div className={styles.board}>
      {/* 列表與選單：有才顯示 */}
      {singles.length > 0 && (
        <Zone board={board} asks={asks}>
          <div className="board-frame">
            {/* 示意圖，好幾張的左右並排 */}
            <div className={clsx(singles.length > 1 && "board-shots--side")}>
              {singles.map((shot, i) => (
                <figure
                  key={i}
                  className={`board-shot board-shot--${shot.kind}`}
                >
                  {shot.name && <figcaption>{shot.name}</figcaption>}
                  <Shot shot={shot} />
                </figure>
              ))}
            </div>

            {/* 圖上看不到的字：在畫面哪裡 → 舊字與新字 */}
            {strips.map(({ place, cells }) => (
              <div key={place} className="board-shot board-strip">
                <span className="board-place">{place}</span>
                {cells.map((cell, i) => (
                  <Cell key={i} cell={cell} />
                ))}
              </div>
            ))}
          </div>
        </Zone>
      )}

      {/* 彈窗、表單、登入頁：有才顯示 */}
      {pairs.map((shot, i) => (
        <Zone key={i} board={board} asks={asks}>
          <Pair shot={shot} />
        </Zone>
      ))}
    </div>
  )
})

Board.displayName = "Board"

export default Board
