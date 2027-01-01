import { getPortalCellWord } from "../../../../board"
import { fillPortalValues } from "../../../../shotSame"
import type {
  PortalCell,
  PortalScreenColumn,
  PortalScreenLine,
} from "../../../../shotTypes"
import { BoardContext, useBoard } from "../../boardContext"
import Cell from "../Cell"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo, useMemo, type ReactNode } from "react"

type GhostProps = {
  className?: string
  children: ReactNode
}

/** 改完的樣子裡看不到的舊字與新字：只佔寬度，上下兩張的欄寬才會一樣 */
const Ghost = memo(({ className, children }: GhostProps) => {
  /** 這張大圖的字 */
  const board = useBoard()

  /** 同一格，畫成要改的字 */
  const marked = useMemo(() => ({ ...board, isDone: false }), [board])

  return (
    <div className={clsx("screenShot-ghost", className)} aria-hidden>
      <BoardContext.Provider value={marked}>{children}</BoardContext.Provider>
    </div>
  )
})

Ghost.displayName = "Ghost"

type HeadProps = {
  name: PortalCell
  /** 一欄拆成兩欄時，這一欄是第幾個 */
  line?: number
  rowSpan?: number
  colSpan?: number
}

/** 一格欄名或分組標題：舊的與新的寫在同一格，沒改的只寫一次 */
const Head = memo(({ name, line, ...span }: HeadProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const { lines, openId, upperId, isDone } = useBoard()

  /** 這一格要改的字 */
  const word = getPortalCellWord(name, lines, line)
  /** 名稱要改，或先不要改 */
  const isNew = !!word && word.now !== word.after
  /** 改完的樣子只標先不要改的 */
  const isMarked = isNew && (!isDone || word.isHold)

  return (
    <th
      {...span}
      className={clsx(
        isMarked && "screenShot-cell--new",
        isMarked && word.isHold && "screenShot-cell--pending",
        isMarked && openId === word.id && "screenShot-cell--open",
        !!word && upperId === word.id && "screenShot-cell--tint",
      )}
    >
      {typeof name === "string" ? (
        <Rich text={name} isSlashBreak />
      ) : (
        <Cell cell={name} line={line} isStacked />
      )}
      {isNew && !isMarked && (
        <Ghost className="screenShot-cell--new">
          <Cell cell={name} line={line} isStacked />
        </Ghost>
      )}
    </th>
  )
})

Head.displayName = "Head"

type LineProps = {
  line: PortalScreenLine | string
}

/** 格子裡的一行字 */
const Line = memo(({ line }: LineProps) => {
  /** 這張大圖的字 & 畫的是不是改完的樣子 */
  const { lines, isDone } = useBoard()

  const { text, look }: PortalScreenLine =
    typeof line === "string" ? { text: line } : line
  /** 這行字在後台的樣子 */
  const lookClass = look && `screenShot-look screenShot-look--${look}`

  if (typeof text === "string")
    return (
      <div className="screenShot-line">
        <span className={lookClass}>{text}</span>
      </div>
    )

  /** 畫出來的舊字與新字 */
  const word = (
    <Cell cell={text} isStacked={look !== "link"} lookClassName={lookClass} />
  )
  /** 這一行要改的字 */
  const item = getPortalCellWord(text, lines)
  /** 改完就沒有了的，不佔位置；要先等別人的還留著 */
  const isGone = isDone && item?.after === "" && !item.wait

  return (
    <div className={clsx("screenShot-line", isGone && "screenShot-line--gone")}>
      {word}
      {isDone && <Ghost>{word}</Ghost>}
    </div>
  )
})

Line.displayName = "Line"

type TableProps = {
  columns: PortalScreenColumn[]
  /** 最後一列是總計 */
  hasTotal?: boolean
}

/** 後台的表格：分組標題 → 欄名 → 示意資料 → 總計列 */
const Table = memo(({ columns, hasTotal }: TableProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const { lines, openId, upperId } = useBoard()

  /** 每一欄：是拆開的第幾個、點開的是不是這一欄 */
  const cols = columns.map((column, i) => {
    const isSplit = column.isSecond || columns[i + 1]?.isSecond
    const line = isSplit ? Number(!!column.isSecond) : undefined
    const id = getPortalCellWord(column.name, lines, line)?.id

    return {
      ...column,
      values: fillPortalValues(column.values),
      line,
      isOpen: !!id && [openId, upperId].includes(id),
    }
  })
  /** 有沒有分組標題 */
  const hasGroup = cols.some(({ group }) => group !== undefined)
  /** 有幾列示意資料 */
  const count = columns[0]?.values.length ?? 0

  return (
    <div className="screenShot-scroll">
      <table>
        <thead>
          <tr>
            {cols.map(({ name, group, line }, i) => {
              if (group === undefined)
                return (
                  <Head
                    key={i}
                    name={name}
                    line={line}
                    rowSpan={hasGroup ? 2 : undefined}
                  />
                )
              // 相鄰同一個分組的合成一格
              if (cols[i - 1]?.group === group) return null
              const end = cols.findIndex((it, k) => k > i && it.group !== group)
              return (
                <Head
                  key={i}
                  name={group}
                  colSpan={(end < 0 ? cols.length : end) - i}
                />
              )
            })}
          </tr>
          {/* 分組底下的欄名 */}
          {hasGroup && (
            <tr>
              {cols.map(
                ({ name, group, line }, i) =>
                  group !== undefined && (
                    <Head key={i} name={name} line={line} />
                  ),
              )}
            </tr>
          )}
        </thead>

        <tbody>
          {Array.from({ length: count }, (_, at) => (
            <tr
              key={at}
              className={clsx(
                hasTotal && at === count - 1 && "screenShot-total",
              )}
            >
              {cols.map(({ values, isOpen, isWrap }, i) => (
                <td key={i} className={clsx(isOpen && "screenShot-cell--tint")}>
                  <div className={clsx(isWrap && "screenShot-wrap")}>
                    {[values[at] ?? ""].flat().map((line, k) => (
                      <Line key={k} line={line} />
                    ))}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
})

Table.displayName = "Table"

export default Table
