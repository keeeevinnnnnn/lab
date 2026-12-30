import type { PortalBoard } from "../../types"
import Cell from "./components/Cell"
import Shot from "./components/Shot"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type BoardProps = Pick<PortalBoard, "shots" | "strips">

/** 一節的示意圖：照後台畫的一張或好幾張，下面接圖上看不到的字 */
const Board = memo(({ shots, strips }: BoardProps) => (
  <div className={styles.board}>
    {/* 示意圖，好幾張的左右並排 */}
    <div className={clsx(shots.length > 1 && "board-shots--side")}>
      {shots.map((shot, i) => (
        <figure key={i} className={`board-shot board-shot--${shot.kind}`}>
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
))

Board.displayName = "Board"

export default Board
