import Board from "../Board"
import useBoardState from "../Board/useBoardState"
import AllWords from "./components/AllWords"
import Notes from "./components/Notes"
import styles from "./index.module.scss"
import { SPEC_SCREEN_FOLD } from "@/components/SpecPage/animations"
import Rich from "@/components/SpecPage/components/Rich"
import { AnimatePresence, motion } from "framer-motion"
import { useId, useState } from "react"

type CardBoardProps = {
  /** 小節編號 */
  no: string
}

/** 一節的大圖：圖照後台畫，點一個字在圖下方看它的譯文、情況與改哪裡 */
const CardBoard = ({ no }: CardBoardProps) => {
  /** 全部列出來展開了 */
  const [isAllOpen, setIsAllOpen] = useState(false)
  /** 全部列出來的 id，給按鈕指過去 */
  const allId = useId()
  /** 這一節的圖與字 & 等回覆的題目 */
  const { board, asks } = useBoardState(no)

  if (!board) return null

  const { lead, holds, decided, words, groups } = board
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

      {/* 待確認的 & 先不要改的 & 我們先定的：有才顯示 */}
      <Notes asks={asks} words={words} holds={holds} decided={decided} />

      {/* 全部列出來：這次有要改的字才顯示 */}
      {rows.length > 0 && (
        <div>
          <button
            type="button"
            className="cardBoard-more"
            aria-expanded={isAllOpen}
            aria-controls={allId}
            onClick={() => setIsAllOpen((prev) => !prev)}
          >
            全部列出來：要改的 {rows.length - phoneCount} 個字
            {phoneCount > 0 && `，手機版另外 ${phoneCount} 個`}
            <i className="cardBoard-moreArrow" />
          </button>
          <div id={allId}>
            <AnimatePresence initial={false}>
              {isAllOpen && (
                <motion.div className="cardBoard-fold" {...SPEC_SCREEN_FOLD}>
                  <AllWords groups={groups} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  )
}

export default CardBoard
