import Board from "../Board"
import useBoardState from "../Board/useBoardState"
import AllWords from "./components/AllWords"
import Notes from "./components/Notes"
import styles from "./index.module.scss"
import More from "@/components/SpecPage/components/More"
import Rich from "@/components/SpecPage/components/Rich"

type CardBoardProps = {
  /** 小節編號 */
  no: string
}

/** 一節的大圖：圖照後台畫，點一個字在圖下方看它的譯文、情況與改哪裡 */
const CardBoard = ({ no }: CardBoardProps) => {
  /** 這一節的圖與字 & 等回覆的題目 */
  const { board, asks } = useBoardState(no)

  if (!board) return null

  const { lead, holds, waits, unseen, contents, words, groups } = board
  /** 這次要改的字 */
  const rows = groups.flatMap((group) => group.rows)
  /** 其中手機版存的另一筆有幾個，圖上看不到 */
  const phoneCount = rows.filter(({ isPhone }) => isPhone).length

  return (
    <div className={styles.cardBoard}>
      {/* 說明：有寫才顯示 */}
      {lead && (
        <div className="cardBoard-lead">
          <Rich text={lead} />
        </div>
      )}

      {/* 圖 & 點開的字 */}
      <Board board={board} asks={asks} />

      {/* 看圖看不出來的事：有才顯示 */}
      <Notes
        asks={asks}
        words={words}
        holds={holds}
        waits={waits}
        unseen={unseen}
        contents={contents}
      />

      {/* 全部列出來：這次有要改的字才顯示 */}
      {rows.length > 0 && (
        <More
          label="全部列出來"
          count={`要改的 ${rows.length - phoneCount} 個字`}
          extra={phoneCount > 0 ? `手機版另外 ${phoneCount} 個` : undefined}
        >
          <AllWords groups={groups} />
        </More>
      )}
    </div>
  )
}

export default CardBoard
