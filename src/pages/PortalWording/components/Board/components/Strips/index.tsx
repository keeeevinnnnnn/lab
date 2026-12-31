import type { PortalStrip } from "../../../../shotTypes"
import Cell from "../Cell"
import { memo } from "react"

type StripsProps = {
  strips: PortalStrip[]
}

/** 圖上看不到的字，一處一行：在畫面哪裡 → 舊字與新字 */
const Strips = memo(({ strips }: StripsProps) =>
  strips.map(({ place, cells }) => (
    <div key={place} className="board-shot board-strip">
      <span className="board-place">{place}</span>
      {cells.map((cell, i) =>
        typeof cell === "string" ? (
          <span key={i}>{cell}</span>
        ) : (
          <Cell key={i} cell={cell} />
        ),
      )}
    </div>
  )),
)

Strips.displayName = "Strips"

export default Strips
