import { PeekContext } from "../../peekContext"
import usePeekHost from "../../usePeekHost"
import type { ReactNode } from "react"

type PeekHostProps = {
  /** 包的是表格的列時，這張表有幾欄：打開的那一塊自己佔一整列 */
  span?: number
  /** 包的是清單的一項時：打開的那一塊自己佔一項 */
  isItem?: boolean
  children: ReactNode
}

/** 裡面的連結在它的正下方打開：包一行字、一條清單，或表格的一列到幾列 */
const PeekHost = ({ span, isItem, children }: PeekHostProps) => {
  const { context, panel } = usePeekHost()

  return (
    <>
      <PeekContext.Provider value={context}>{children}</PeekContext.Provider>
      {panel && !!span && (
        <tr className="specPeek-tr">
          <td colSpan={span}>{panel}</td>
        </tr>
      )}
      {panel && isItem && <li className="specPeek-item">{panel}</li>}
      {!span && !isItem && panel}
    </>
  )
}

export default PeekHost
