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
  /** 舊字在畫面上另有樣子時，例狀態的色塊 */
  oldClassName?: string
}

/** 圖上的一格字：沒變的只有字，要改的寫成舊字 → 新字，還不能動的只寫現在的字 */
const Cell = memo(({ cell, line, isStacked, oldClassName }: CellProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const { isCard, lines, openId } = useBoard()

  if (typeof cell === "string") return cell

  /** 這一格拆出來的每一個字 */
  const items = lines.get(getPortalCellKey(cell)) ?? []

  return (line === undefined ? items : items.slice(line, line + 1)).map(
    (item, i) => {
      if (typeof item === "string") return <Fragment key={i}>{item}</Fragment>

      const { id, row, now, after, pending } = item
      // 名稱不變，只有格子裡的字會變
      if (isCard && now === after)
        return (
          <span key={i} data-row={row}>
            {now}
          </span>
        )

      return (
        <span
          key={i}
          data-row={row}
          className={clsx(
            "board-pair",
            (isStacked || isPortalLongWord(after)) && "board-pair--stacked",
            openId === id && "board-pair--open",
          )}
        >
          {isCard ? (
            now &&
            !pending && <s className={clsx("board-old", oldClassName)}>{now}</s>
          ) : (
            <>
              <span
                className={clsx(now ? "board-old" : "board-none", oldClassName)}
              >
                {now || "現在沒有"}
              </span>
              <span className="board-arrow">→</span>
            </>
          )}
          <Word word={item} />
        </span>
      )
    },
  )
})

Cell.displayName = "Cell"

export default Cell
