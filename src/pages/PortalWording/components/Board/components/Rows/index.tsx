import { getPortalCellKey } from "../../../../constants"
import type { PortalRowsShot } from "../../../../shotTypes"
import { useBoard } from "../../boardContext"
import Word from "../Word"
import clsx from "clsx"
import { memo } from "react"

type RowsProps = {
  shot: PortalRowsShot
}

/** 沒有畫面可以放在一起看的字，一列一個：現在 → 改版後，一個拆成幾個就寫在同一格 */
const Rows = memo(({ shot }: RowsProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const { lines, openId } = useBoard()

  return (
    <table className="board-rows">
      <thead>
        <tr>
          <th>
            <span className="board-tag board-tag--now">現在</span>
          </th>
          <th>
            <span className="board-tag board-tag--after">改版後</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {shot.cells.map((cell) => {
          /** 這一列的新字 */
          const words = (lines.get(getPortalCellKey(cell)) ?? []).filter(
            (item) => typeof item !== "string",
          )
          return (
            <tr key={cell} data-row={words[0]?.row}>
              <td>
                <span className="board-old">{words[0]?.now}</span>
              </td>
              <td>
                {words.map((word) => (
                  <div
                    key={word.id}
                    className={clsx(
                      "board-pair",
                      openId === word.id && "board-pair--open",
                    )}
                  >
                    <Word word={word} />
                  </div>
                ))}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
})

Rows.displayName = "Rows"

export default Rows
