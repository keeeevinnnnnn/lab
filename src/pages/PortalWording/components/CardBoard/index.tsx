import { PORTAL_CARD_GAP } from "../../constants"
import Board from "../Board"
import { BoardContext } from "../Board/boardContext"
import useBoardState from "../Board/useBoardState"
import { CARD_TIP_MOVE } from "./animations"
import AllWords from "./components/AllWords"
import Notes from "./components/Notes"
import WordCard from "./components/WordCard"
import styles from "./index.module.scss"
import { SPEC_SCREEN_FOLD } from "@/components/SpecPage/animations"
import Rich from "@/components/SpecPage/components/Rich"
import { useMemoizedFn, useSize, useUpdateEffect } from "ahooks"
import { AnimatePresence, motion } from "framer-motion"
import { useId, useLayoutEffect, useRef, useState } from "react"

type CardBoardProps = {
  /** 小節編號 */
  no: string
}

/** 一節的大圖：圖照後台畫，點一個字在圖下方看它的譯文、情況與改哪裡 */
const CardBoard = ({ no }: CardBoardProps) => {
  /** 尖角對準的位置 */
  const [tipX, setTipX] = useState<number>()
  /** 全部列出來展開了 */
  const [isAllOpen, setIsAllOpen] = useState(false)
  /** 圖 */
  const shotRef = useRef<HTMLDivElement>(null)
  /** 點開的面板 */
  const cardRef = useRef<HTMLDivElement>(null)
  /** 全部列出來的 id，給按鈕指過去 */
  const allId = useId()
  /** 這一節的圖與字 & 展開狀態 */
  const { board, context } = useBoardState(no)
  const { asks, openId, detailsId } = context
  /** 圖的寬度，變了尖角要重新對準 */
  const width = useSize(shotRef)?.width

  /** 展開的那個字在圖上的位置，同一個字畫了好幾次就取剛剛點的那一個 */
  const findWord = useMemoizedFn(() => {
    const words = Array.from(
      shotRef.current?.querySelectorAll(`[data-word="${openId}"]`) ?? [],
    )
    return words.find((el) => el === document.activeElement) ?? words[0]
  })

  /** 面板超出畫面下緣 → 往下捲剛好的距離，點的那個字也留在畫面裡 */
  const revealCard = useMemoizedFn(() => {
    const main = shotRef.current?.closest(".specPage-main")
    const card = cardRef.current
    if (!main || !card) return
    const view = main.getBoundingClientRect()
    const cardTop = card.getBoundingClientRect().top
    const wordTop = findWord()?.getBoundingClientRect().top ?? cardTop
    const over =
      cardTop + card.offsetHeight + PORTAL_CARD_GAP.bottom - view.bottom
    const room = wordTop - view.top - PORTAL_CARD_GAP.top
    const top = Math.min(over, room)
    if (top > 0) main.scrollBy({ top, behavior: "smooth" })
  })

  // 換一個字或寬度變了 → 尖角重新對準
  useLayoutEffect(() => {
    const shot = shotRef.current
    const word = findWord()
    if (!shot || !word) return setTipX(undefined)
    const box = word.getBoundingClientRect()
    setTipX(box.left + box.width / 2 - shot.getBoundingClientRect().left)
  }, [findWord, openId, width])

  // 換一個字看 → 面板跟著進畫面
  useUpdateEffect(() => {
    if (openId) revealCard()
  }, [openId])

  if (!board) return null

  const { lead, holds, decided, strips, shots, words, groups } = board
  /** 點開的字 */
  const openWord = words.find(({ id }) => id === openId)
  /** 這次要改的字 */
  const rows = groups.flatMap((group) => group.rows)
  /** 其中手機版存的另一筆有幾個，圖上看不到 */
  const phoneCount = rows.filter(({ isPhone }) => isPhone).length

  return (
    <BoardContext.Provider value={context}>
      <div className={styles.cardBoard}>
        {/* 說明：有寫才顯示 */}
        {lead && (
          <div className="cardBoard-lead">
            <Rich text={lead} />
          </div>
        )}

        {/* 圖 & 點開的字 */}
        <div>
          <div ref={shotRef}>
            <Board shots={shots} strips={strips} />
          </div>
          <div id={detailsId} className="cardBoard-details">
            <AnimatePresence>
              {openWord && tipX !== undefined && (
                <motion.i
                  className="cardBoard-tip"
                  initial={{ x: tipX, opacity: 0 }}
                  animate={{ x: tipX, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={CARD_TIP_MOVE}
                />
              )}
            </AnimatePresence>
            <AnimatePresence initial={false}>
              {openWord && (
                <motion.div className="cardBoard-fold" {...SPEC_SCREEN_FOLD}>
                  <div ref={cardRef} className="cardBoard-panel">
                    <WordCard word={openWord} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 還不能動的原因 & 我們先定的：有才顯示 */}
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
    </BoardContext.Provider>
  )
}

export default CardBoard
