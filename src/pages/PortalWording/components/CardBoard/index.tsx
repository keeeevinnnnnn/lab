import { PORTAL_BOARDS } from "../../board"
import { PORTAL_DETAILS } from "../../detail"
import Board from "../Board"

type CardBoardProps = {
  /** 小節編號 */
  no: string
}

/** 一節的大圖：圖照後台畫，點一個字在它下方看譯文、情況與改哪裡 */
const CardBoard = ({ no }: CardBoardProps) => {
  /** 這一節的圖與字 */
  const board = PORTAL_BOARDS[no]
  /** 圖上看不到的細節 */
  const detail = PORTAL_DETAILS[no]

  if (!board || !detail) return null

  return <Board board={board} detail={detail} />
}

export default CardBoard
