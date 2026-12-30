import { getPortalCellKey } from "../../../../constants"
import type { PortalRowsShot } from "../../../../shotTypes"
import { useBoard } from "../../boardContext"
import Word from "../Word"
import clsx from "clsx"
import { memo } from "react"

type RowsProps = {
  shot: PortalRowsShot
}

/** 沒有畫面可以放在一起看的字，一列一個：左邊舊字，右邊新字，拆成幾個就寫在同一格 */
const Rows = memo(({ shot }: RowsProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const { lines, openId } = useBoard()

  return (
    <div className="board-rows">
      {shot.cells.map((cell) => {
        /** 這一列的新字 */
        const words = (lines.get(getPortalCellKey(cell)) ?? []).filter(
          (item) => typeof item !== "string",
        )

        return (
          <div key={cell} data-row={words[0]?.row}>
            <span>
              <s className="board-old">{words[0]?.now}</s>
            </span>
            <div>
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
            </div>
          </div>
        )
      })}
    </div>
  )
})

Rows.displayName = "Rows"

export default Rows
