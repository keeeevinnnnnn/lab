import { getPortalCellKey } from "../../../../constants"
import type { PortalColumn } from "../../../../shotTypes"
import { useBoard } from "../../boardContext"
import Cell from "../Cell"
import Word from "../Word"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo } from "react"

type TableProps = {
  columns: PortalColumn[]
}

/** 新舊疊在同一張表：分組 → 現在 → 改版後 → 一筆示意資料 */
const Table = memo(({ columns }: TableProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const { lines, openId } = useBoard()

  /** 每一欄：現在的欄名，與改版後的一格或好幾格 */
  const cols = columns.map(({ name, group, value }) => {
    const items =
      typeof name === "string" ? [] : (lines.get(getPortalCellKey(name)) ?? [])
    const words = items.filter((item) => typeof item !== "string")
    return {
      group,
      words,
      now: words[0]?.now ?? (typeof name === "string" ? name : ""),
      row: words[0]?.row,
      values: Array.isArray(value) ? value : [value],
      span: Math.max(1, words.length),
    }
  })
  /** 相鄰同一個分組的合成一格 */
  const groups = cols.reduce<{ name: PortalColumn["group"]; span: number }[]>(
    (list, { group, span }) => {
      const last = list.at(-1)
      if (last && last.name === group) last.span += span
      else list.push({ name: group, span })
      return list
    },
    [],
  )

  return (
    <div className="board-scroll">
      <table>
        <thead>
          {/* 分組標題 */}
          {cols.some(({ group }) => group !== undefined) && (
            <tr className="board-groups">
              <td />
              {groups.map(({ name, span }, i) => (
                <th key={i} colSpan={span}>
                  {name !== undefined && <Cell cell={name} isStacked />}
                </th>
              ))}
            </tr>
          )}

          {/* 現在 */}
          <tr className="board-now">
            <th scope="row">
              <span className="board-tag board-tag--now">現在</span>
            </th>
            {cols.map(({ now, row, words, span }, i) => (
              <th
                key={i}
                colSpan={span}
                data-row={row}
                className={clsx(words.length && "board-cell--changed")}
              >
                <span className={clsx(words.length && "board-old")}>
                  <Rich text={now} isSlashBreak />
                </span>
              </th>
            ))}
          </tr>

          {/* 改版後 */}
          <tr className="board-after">
            <th scope="row">
              <span className="board-tag board-tag--after">改版後</span>
            </th>
            {cols.map(({ words }, i) =>
              words.length ? (
                words.map((word) => (
                  <th
                    key={word.id}
                    className={clsx(
                      "board-cell--changed",
                      openId === word.id && "board-cell--open",
                    )}
                  >
                    <Word word={word} />
                  </th>
                ))
              ) : (
                <th key={i}>不變</th>
              ),
            )}
          </tr>
        </thead>

        {/* 一筆示意資料，拆成幾欄的照順序各放一個 */}
        <tbody>
          <tr>
            <td />
            {cols.flatMap(({ values, words, span }, i) =>
              Array.from({ length: span }, (_, at) => (
                <td
                  key={`${i}-${at}`}
                  className={clsx(words.length && "board-cell--changed")}
                >
                  {(span > 1 ? values.slice(at, at + 1) : values).map(
                    (value, k) => (
                      <div key={k}>
                        <Cell cell={value} />
                      </div>
                    ),
                  )}
                </td>
              )),
            )}
          </tr>
        </tbody>
      </table>
    </div>
  )
})

Table.displayName = "Table"

export default Table
