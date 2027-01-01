import Board from "../Board"
import useBoardState from "../Board/useBoardState"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"

type CardBoardProps = {
  /** 小節編號 */
  no: string
}

/** 一節的大圖：圖照後台畫，點一個字在它下方看譯文、情況與改哪裡 */
const CardBoard = ({ no }: CardBoardProps) => {
  /** 這一節的圖與字 & 圖上看不到的細節 & 等回覆的題目 */
  const { board, detail, asks } = useBoardState(no)

  if (!board || !detail) return null

  const { lead } = board

  return (
    <div className={styles.cardBoard}>
      {/* 說明：有寫才顯示 */}
      {lead && (
        <div className="cardBoard-lead">
          <Rich text={lead} />
        </div>
      )}

      {/* 圖 & 圖上看不到的細節 & 點開的字 */}
      <Board board={board} detail={detail} asks={asks} />
    </div>
  )
}

export default CardBoard
