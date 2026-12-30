import { PORTAL_BOARD_ALL_WORDS } from "../../constants"
import { BoardContext } from "./boardContext"
import AskList from "./components/AskList"
import Cell from "./components/Cell"
import Details from "./components/Details"
import Shot from "./components/Shot"
import styles from "./index.module.scss"
import useBoardState from "./useBoardState"
import { SPEC_SCREEN_FOLD } from "@/components/SpecPage/animations"
import Rich from "@/components/SpecPage/components/Rich"
import { useMemoizedFn, useUpdateEffect } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { useRef, useState } from "react"

type BoardProps = {
  /** 小節編號 */
  no: string
}

/** 一節的大圖：現在與改版後畫在同一張，點改過的字看譯文與改哪個檔 */
const Board = ({ no }: BoardProps) => {
  /** 手機版的另一批字展開了 */
  const [isPhoneOpen, setIsPhoneOpen] = useState(false)
  /** 展開的譯文 */
  const detailsRef = useRef<HTMLDivElement>(null)
  /** 這一節的圖與字 & 展開狀態 */
  const { board, context } = useBoardState(no)
  const { asks, openId, detailsId, onToggle } = context

  /** 只展開一個字時，把它的譯文帶進畫面 */
  const revealDetails = useMemoizedFn(() => {
    if (!openId || openId === PORTAL_BOARD_ALL_WORDS) return
    detailsRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  })

  // 換一個字看 → 譯文跟著進畫面
  useUpdateEffect(() => revealDetails(), [openId])

  if (!board) return null

  const { lead, strips, shots, words, phoneWords } = board
  /** 展開的字 */
  const openWords =
    openId === PORTAL_BOARD_ALL_WORDS
      ? words
      : words.filter(({ id }) => id === openId)

  return (
    <BoardContext.Provider value={context}>
      <div className={styles.board}>
        {/* 說明：有寫才顯示 */}
        {lead && (
          <p className="board-lead">
            <Rich text={lead} />
          </p>
        )}

        <div className="board-frame">
          {/* 不在下面那張圖上的字：在畫面哪裡 → 舊字 → 新字 */}
          {strips.map(({ place, cells }) => (
            <div key={place} className="board-strip">
              <span className="board-place">{place}</span>
              <div className="board-stripCells">
                {cells.map((cell, i) => (
                  <Cell key={i} cell={cell} />
                ))}
              </div>
            </div>
          ))}

          {/* 示意圖，好幾張的左右並排 */}
          <div className={clsx(shots.length > 1 && "board-shots--side")}>
            {shots.map((shot, i) => (
              <figure key={i} className={`board-shot board-shot--${shot.kind}`}>
                {shot.name && <figcaption>{shot.name}</figcaption>}
                <Shot shot={shot} />
              </figure>
            ))}
          </div>

          {/* 點開的字：譯文 & 改哪裡 */}
          <div id={detailsId} ref={detailsRef} className="board-details">
            <AnimatePresence initial={false}>
              {openWords.length > 0 && (
                <motion.div
                  className="board-fold"
                  {...SPEC_SCREEN_FOLD}
                  onAnimationComplete={revealDetails}
                >
                  <Details words={openWords} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 等回覆的題目：有才顯示 */}
        <AskList asks={asks} />

        {/* 收著的兩樣：全部的譯文 & 手機版的另一批字 */}
        <div className="board-foot">
          <button
            type="button"
            className="board-more"
            aria-expanded={openId === PORTAL_BOARD_ALL_WORDS}
            aria-controls={detailsId}
            onClick={() => onToggle(PORTAL_BOARD_ALL_WORDS)}
          >
            一次看 {words.length} 個字的譯文
            <i className="board-moreArrow" />
          </button>
          {phoneWords.length > 0 && (
            <button
              type="button"
              className="board-more"
              aria-expanded={isPhoneOpen}
              onClick={() => setIsPhoneOpen((prev) => !prev)}
            >
              手機版明細另有 {phoneWords.length} 個舊字，新字跟上面一樣
              <i className="board-moreArrow" />
            </button>
          )}
        </div>
        <AnimatePresence initial={false}>
          {isPhoneOpen && (
            <motion.div className="board-fold" {...SPEC_SCREEN_FOLD}>
              <div className="board-phone">
                <Details words={phoneWords} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </BoardContext.Provider>
  )
}

export default Board
