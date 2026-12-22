import type { ReportTableData, ReportTableHead } from "../../types"
import Rich from "../Rich"
import clsx from "clsx"
import { memo } from "react"

/** 這一欄的對齊方式 */
const getCellClass = (head?: ReportTableHead) => {
  if (typeof head !== "object") return undefined
  if (head.n) return "report-cell--num"
  if (head.nw) return "report-cell--nowrap"
  return undefined
}

type TableProps = ReportTableData & {
  /** 圖框裡的資料表：字小一點、列矮一點 */
  small?: boolean
  /** 標亮第幾列，沒有是 null */
  active?: number | null
  /** 游標移到第幾列上，移開是 null */
  onHover?: (index: number | null) => void
}

/** 表格 */
const Table = memo(({ head, rows, small, active, onHover }: TableProps) => (
  <div className="report-tableWrap">
    <table className={clsx("report-table", small && "report-table--small")}>
      <thead>
        <tr>
          {head.map((item, index) => (
            <th
              key={index}
              className={clsx(
                typeof item === "object" && item.n && "report-cell--num",
              )}
            >
              <Rich text={typeof item === "object" ? item.t : item} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => {
          const cells = Array.isArray(row) ? row : row.c
          return (
            <tr
              key={rowIndex}
              className={clsx(
                !Array.isArray(row) && "report-row--em",
                rowIndex === active && "report-row--on",
              )}
              onPointerEnter={onHover && (() => onHover(rowIndex))}
              onPointerLeave={onHover && (() => onHover(null))}
            >
              {cells.map((cell, index) => (
                <td key={index} className={getCellClass(head[index])}>
                  <Rich text={cell} />
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  </div>
))

export default Table
