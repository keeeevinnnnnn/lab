import { getPortalCellLines } from "../../../../constants"
import type { PortalCell } from "../../../../shotTypes"
import { useShot } from "../../shotContext"
import Mark from "../Mark"
import styles from "./index.module.scss"
import type { ReactNode } from "react"
import { memo } from "react"

type WordProps = {
  cell: PortalCell
  /** 只畫第幾行，沒寫就全部畫 */
  line?: number
  /** 不替另一個版本的字留位置，寬度由外面管的時候用 */
  isBare?: boolean
  /** 一行字怎麼畫，沒寫就是純文字 */
  render?: (text: string) => ReactNode
}

/** 畫面上的一格字：有改的標出來，並替另一個版本的字留位置，兩張才會一樣寬 */
const Word = memo(({ cell, line, isBare, render }: WordProps) => {
  const { words, focus, isAfter } = useShot()

  /** 這一格在某個版本的每一行 */
  const renderLines = (after: boolean) => {
    const lines = getPortalCellLines(cell, words, after)
    return (line === undefined ? lines : lines.slice(line, line + 1)).map(
      (text) => <span key={text}>{render ? render(text) : text}</span>,
    )
  }

  if (typeof cell === "string") return render ? render(cell) : cell

  /** 這個版本的字 */
  const lines = renderLines(isAfter)
  /** 這個版本沒有這個字時，虛線框裡寫的 */
  const emptyText = isAfter ? "拿掉" : "現在沒有"
  /** 另一個版本的字，看不見，只佔位置 */
  const ghost = (
    <span className={styles.wordGhost} aria-hidden>
      {renderLines(!isAfter)}
    </span>
  )

  return (
    <span className={styles.word}>
      <Mark
        isFocused={focus !== null && cell === focus + 1}
        emptyText={lines.length ? undefined : emptyText}
      >
        {lines.length ? lines : ghost}
      </Mark>
      {!isBare && ghost}
    </span>
  )
})

export default Word
