import {
  getPortalDoneText,
  isPortalLongWord,
  PORTAL_NONE,
} from "../../../../constants"
import { getPortalCellKey } from "../../../../shotCells"
import type { PortalCell } from "../../../../shotTypes"
import { useBoard } from "../../boardContext"
import Word from "../Word"
import Rich from "@/components/SpecPage/components/Rich"
import { getSpecRowFullKey } from "@/components/SpecPage/constants"
import clsx from "clsx"
import { Fragment, memo } from "react"

type CellProps = {
  cell: PortalCell
  /** 只畫第幾個，沒寫就全部畫 */
  line?: number
  /** 格子窄，舊字與新字上下排 */
  isStacked?: boolean
  /** 這個字在後台另有樣子時，例狀態的色塊；舊字與改完的字都照這個樣子 */
  lookClassName?: string
}

/** 圖上的一格字：沒變的只有字，要改的寫舊字與新字，先不要改的只寫現在的字；改完的樣子只寫新字 */
const Cell = memo(({ cell, line, isStacked, lookClassName }: CellProps) => {
  /** 這張大圖的字 & 展開哪一個 & 看哪一種語言 */
  const { lines, openId, isDone, lang } = useBoard()

  if (typeof cell === "string") return cell

  /** 這一格拆出來的每一個字 */
  const items = lines.get(getPortalCellKey(cell)) ?? []

  return (line === undefined ? items : items.slice(line, line + 1)).map(
    (item, i) => {
      if (typeof item === "string") return <Fragment key={i}>{item}</Fragment>

      const { id, now, after, wait, isHold } = item
      /** 規格表的哪一列，參照跳過來用；這一節沒有列到的字照舊字算 */
      const row = item.row ?? (now || PORTAL_NONE)
      /** 舊字只寫在拆出來的第一個前面 */
      const isFirst = (line ?? i) === 0
      /** 同一個字在上下或左右兩張上的代號 */
      const wordKey = `${id} ${after}`
      // 先不要改的在改完的樣子上照樣標出來，不然看起來像漏改
      if (isDone && !isHold) {
        /** 改完寫什麼：要拿掉、但要先等別人的，還是現在的字 */
        const text = after || (wait && now)
        return (
          text && (
            <span
              key={i}
              data-word={wordKey}
              data-late={wait && ""}
              className={clsx(
                "board-done",
                lang > 0 && !!after && now !== after && "board-done--local",
                lookClassName,
              )}
            >
              <Rich text={getPortalDoneText(text, lang)} isSlashBreak />
            </span>
          )
        )
      }
      // 名稱不變，只有格子裡的字會變
      if (now === after)
        return (
          <span key={i} data-row={row}>
            {now}
          </span>
        )

      return (
        <span
          key={i}
          data-word={wordKey}
          data-row={isDone ? undefined : row}
          data-row-full={getSpecRowFullKey([row, after])}
          className={clsx(
            "board-pair",
            (isStacked || isPortalLongWord(after)) && "board-pair--stacked",
            openId === id && "board-pair--open",
          )}
        >
          {now && !isHold && isFirst && (
            <s className={clsx("board-old", lookClassName)}>{now}</s>
          )}
          <Word word={item} />
        </span>
      )
    },
  )
})

Cell.displayName = "Cell"

export default Cell
