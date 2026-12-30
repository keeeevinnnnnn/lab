import { getPortalCellLines } from "../../../../../../constants"
import type { PortalCell, PortalColumn } from "../../../../../../shotTypes"
import { useShot } from "../../../../shotContext"
import Word from "../../../Word"
import styles from "./index.module.scss"
import clsx from "clsx"
import { Fragment, memo } from "react"

type TableProps = {
  columns: PortalColumn[]
}

/** 後台的資料表：一欄改版後拆成兩欄時，現在那張把它畫成兩欄寬 */
const Table = memo(({ columns }: TableProps) => {
  const { words, focus, isAfter } = useShot()

  /** 每一欄改版後佔幾欄 */
  const cols = columns.map((column) => ({
    ...column,
    span: Math.max(1, getPortalCellLines(column.name, words, true).length),
  }))
  /** 相鄰同一個分組的合成一格 */
  const groups = cols.reduce<{ column: (typeof cols)[number]; span: number }[]>(
    (list, column) => {
      const last = list.at(-1)
      if (last && column.group && last.column.group === column.group)
        last.span += column.span
      else list.push({ column, span: column.span })
      return list
    },
    [],
  )
  const hasGroup = cols.some((column) => column.group)

  /** 某個版本的這一欄要分成幾格來畫 */
  const getParts = (span: number, after: boolean) =>
    after && span > 1
      ? Array.from({ length: span }, (_, i) => ({ line: i, span: 1 }))
      : [{ line: undefined, span }]

  /** 改版後那張，這一欄換過字、正在講的就是它 */
  const getStateClass = (base: "table-name" | "table-cell", name: PortalCell) =>
    clsx(
      isAfter && typeof name !== "string" && `${base}--changed`,
      isAfter && focus !== null && name === focus + 1 && `${base}--focus`,
    )

  /** 一格裡的值 */
  const renderValue = (column: PortalColumn, row: number, line?: number) => {
    const value = column.values[row] ?? ""
    const tone = Array.isArray(column.tone) ? column.tone[row] : column.tone

    return (
      <div className={clsx("table-value", tone && `table-value--${tone}`)}>
        {(Array.isArray(value) ? value : [value]).map((cell, i) => (
          <span key={i}>
            {/* 跟著拆開的值不是改字，不標 */}
            {typeof cell === "object" ? (
              getPortalCellLines(cell, words, isAfter)[line ?? 0]
            ) : (
              <Word cell={cell} line={line} isBare />
            )}
          </span>
        ))}
      </div>
    )
  }

  /** 看不見的一列：放某個版本所有的字，兩張表的欄寬才會一樣 */
  const renderSizer = (after: boolean) => (
    <Fragment key={String(after)}>
      {hasGroup && (
        <tr className="table-sizer">
          {groups.map(({ column, span }, i) => (
            <td key={i} colSpan={span}>
              <div>
                {column.group && getPortalCellLines(column.group, words, after)}
              </div>
            </td>
          ))}
        </tr>
      )}
      <tr className="table-sizer">
        {cols.flatMap(({ name, values, span }, i) =>
          getParts(span, after).map((part) => (
            <td key={`${i}-${part.line}`} colSpan={part.span}>
              {[name, ...values.flat()].map((cell, k) => (
                <div key={k} className={k ? undefined : "table-sizerName"}>
                  {getPortalCellLines(cell, words, after)[part.line ?? 0]}
                </div>
              ))}
            </td>
          )),
        )}
      </tr>
    </Fragment>
  )

  return (
    <div className={styles.table} data-scroll>
      <table>
        <thead>
          {/* 分組標題 */}
          {hasGroup && (
            <tr>
              {groups.map(({ column, span }, i) =>
                column.group ? (
                  <th
                    key={i}
                    colSpan={span}
                    className={getStateClass("table-name", column.group)}
                  >
                    <Word cell={column.group} isBare />
                  </th>
                ) : (
                  getParts(span, isAfter).map((part) => (
                    <th
                      key={`${i}-${part.line}`}
                      colSpan={part.span}
                      rowSpan={2}
                      className={getStateClass("table-name", column.name)}
                    >
                      <Word cell={column.name} line={part.line} isBare />
                    </th>
                  ))
                ),
              )}
            </tr>
          )}

          {/* 欄名 */}
          <tr>
            {cols
              .filter((column) => !hasGroup || column.group)
              .flatMap(({ name, span }, i) =>
                getParts(span, isAfter).map((part) => (
                  <th
                    key={`${i}-${part.line}`}
                    colSpan={part.span}
                    className={getStateClass("table-name", name)}
                  >
                    <Word cell={name} line={part.line} isBare />
                  </th>
                )),
              )}
          </tr>
        </thead>

        <tbody>
          {/* 示意的資料 */}
          {cols[0]?.values.map((_, row) => (
            <tr key={row}>
              {cols.flatMap((column, i) =>
                getParts(column.span, isAfter).map((part) => (
                  <td
                    key={`${i}-${part.line}`}
                    colSpan={part.span}
                    className={clsx(
                      !(i % 2) && "table-cell--odd",
                      getStateClass("table-cell", column.name),
                    )}
                  >
                    {renderValue(column, row, part.line)}
                  </td>
                )),
              )}
            </tr>
          ))}

          {/* 撐欄寬用 */}
          {[false, true].map(renderSizer)}
        </tbody>
      </table>
    </div>
  )
})

export default Table
