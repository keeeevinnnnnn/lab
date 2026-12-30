import { getPortalCellKey, isPortalLongWord } from "../../../../constants"
import type { PortalCell } from "../../../../shotTypes"
import { useBoard } from "../../boardContext"
import Word from "../Word"
import clsx from "clsx"
import { Fragment, memo } from "react"

type CellProps = {
  cell: PortalCell
  /** 只畫第幾個，沒寫就全部畫 */
  line?: number
  /** 格子窄，舊字與新字上下排 */
  isStacked?: boolean
}

/** 圖上的一格字：沒變的只有字，要改的寫成舊字 → 新字 */
const Cell = memo(({ cell, line, isStacked }: CellProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const { lines, openId } = useBoard()

  if (typeof cell === "string") return cell

  /** 這一格拆出來的每一個字 */
  const items = lines.get(getPortalCellKey(cell)) ?? []

  return (line === undefined ? items : items.slice(line, line + 1)).map(
    (item, i) =>
      typeof item === "string" ? (
        <Fragment key={i}>{item}</Fragment>
      ) : (
        <span
          key={i}
          data-row={item.row}
          className={clsx(
            "board-pair",
            (isStacked || isPortalLongWord(item.after)) &&
              "board-pair--stacked",
            openId === item.id && "board-pair--open",
          )}
        >
          <span className={item.now ? "board-old" : "board-none"}>
            {item.now || "現在沒有"}
          </span>
          <span className="board-arrow">→</span>
          <Word word={item} />
        </span>
      ),
  )
})

Cell.displayName = "Cell"

export default Cell
