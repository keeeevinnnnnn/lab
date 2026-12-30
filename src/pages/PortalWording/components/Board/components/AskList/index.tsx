import type { PortalBoardAsk } from "../../../../types"
import styles from "./index.module.scss"
import { useSpec } from "@/components/SpecPage/context"
import { memo } from "react"

type AskListProps = {
  asks: PortalBoardAsk[]
}

/** 大圖下方等回覆的題目：有才顯示，點了跳到那一題 */
const AskList = memo(({ asks }: AskListProps) => {
  /** 跳到別的小節 */
  const { onJump } = useSpec()

  if (!asks.length) return null

  return (
    <ul className={styles.askList}>
      {asks.map(({ link, rows }, i) => (
        <li key={`${link.no}-${link.row}`}>
          <button
            type="button"
            className="askList-row"
            onClick={(event) =>
              onJump(link.no, { el: event.currentTarget }, link.row)
            }
          >
            <i className="board-askNo">{rows.length ? i + 1 : "整節"}</i>
            <span>
              {link.text}
              <span className="askList-go">
                {link.no} 第 {link.row} 題 ›
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
})

AskList.displayName = "AskList"

export default AskList
