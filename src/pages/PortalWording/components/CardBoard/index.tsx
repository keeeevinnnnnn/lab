import { BoardContext } from "../Board/boardContext"
import Cell from "../Board/components/Cell"
import Shot from "../Board/components/Shot"
import boardStyles from "../Board/index.module.scss"
import useBoardState from "../Board/useBoardState"
import { CARD_TIP_MOVE } from "./animations"
import AllWords from "./components/AllWords"
import Notes from "./components/Notes"
import WordCard from "./components/WordCard"
import styles from "./index.module.scss"
import { SPEC_SCREEN_FOLD } from "@/components/SpecPage/animations"
import Rich from "@/components/SpecPage/components/Rich"
import { useMemoizedFn, useSize, useUpdateEffect } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { useId, useLayoutEffect, useRef, useState } from "react"

/** 面板底下留的空，與點的那個字上面留的空 */
const CARD_GAP = { bottom: 16, top: 56 }

type CardBoardProps = {
  /** 小節編號 */
  no: string
}

/** 一節的大圖，字卡版：圖照後台畫，點一個字在圖下方看它的譯文、情況與改哪裡 */
const CardBoard = ({ no }: CardBoardProps) => {
  /** 尖角對準的位置 */
  const [tipX, setTipX] = useState<number>()
  /** 全部列出來展開了 */
  const [isAllOpen, setIsAllOpen] = useState(false)
  /** 圖加面板的外框 */
  const stageRef = useRef<HTMLDivElement>(null)
  /** 點開的面板 */
  const cardRef = useRef<HTMLDivElement>(null)
  /** 全部列出來的 id，給按鈕指過去 */
  const allId = useId()
  /** 這一節的圖與字 & 展開狀態 */
  const { board, context } = useBoardState(no)
  const { asks, openId, detailsId } = context
  /** 外框的寬度，變了尖角要重新對準 */
  const width = useSize(stageRef)?.width

  /** 展開的那個字在圖上的位置，同一個字畫了好幾次就取剛剛點的那一個 */
  const findWord = useMemoizedFn(() => {
    const words = Array.from(
      stageRef.current?.querySelectorAll(
        `.board-frame [data-word="${openId}"]`,
      ) ?? [],
    )
    return words.find((el) => el === document.activeElement) ?? words[0]
  })

  /** 面板超出畫面下緣 → 往下捲剛好的距離，點的那個字也留在畫面裡 */
  const revealCard = useMemoizedFn(() => {
    const main = stageRef.current?.closest(".specPage-main")
    const card = cardRef.current
    if (!main || !card) return
    const view = main.getBoundingClientRect()
    const cardTop = card.getBoundingClientRect().top
    const wordTop = findWord()?.getBoundingClientRect().top ?? cardTop
    const over = cardTop + card.offsetHeight + CARD_GAP.bottom - view.bottom
    const room = wordTop - view.top - CARD_GAP.top
    const top = Math.min(over, room)
    if (top > 0) main.scrollBy({ top, behavior: "smooth" })
  })

  // 換一個字或寬度變了 → 尖角重新對準
  useLayoutEffect(() => {
    const stage = stageRef.current
    const word = findWord()
    if (!stage || !word) return setTipX(undefined)
    const box = word.getBoundingClientRect()
    setTipX(box.left + box.width / 2 - stage.getBoundingClientRect().left)
  }, [findWord, openId, width])

  // 換一個字看 → 面板跟著進畫面
  useUpdateEffect(() => {
    if (openId) revealCard()
  }, [openId])

  if (!board) return null

  const { lead, decided, strips, shots, words, groups } = board
  /** 點開的字 */
  const openWord = words.find(({ id }) => id === openId)
  /** 這次要改的有幾個字 */
  const count = groups.reduce((sum, { rows }) => sum + rows.length, 0)

  return (
    <BoardContext.Provider value={context}>
      <div className={clsx(boardStyles.board, styles.cardBoard)}>
        {/* 說明：有寫才顯示 */}
        {lead && (
          <div className="board-lead">
            <Rich text={lead} />
          </div>
        )}

        <div ref={stageRef}>
          <div className="board-frame">
            {/* 示意圖，好幾張的左右並排 */}
            <div className={clsx(shots.length > 1 && "board-shots--side")}>
              {shots.map((shot, i) => (
                <figure
                  key={i}
                  className={`board-shot board-shot--${shot.kind}`}
                >
                  {shot.name && <figcaption>{shot.name}</figcaption>}
                  <Shot shot={shot} />
                </figure>
              ))}
            </div>

            {/* 圖上看不到的字：在畫面哪裡 → 舊字 → 新字 */}
            {strips.map(({ place, cells }) => (
              <div key={place} className="board-shot--screen cardBoard-strip">
                {place}
                {cells.map((cell, i) => (
                  <Cell key={i} cell={cell} />
                ))}
              </div>
            ))}
          </div>

          {/* 點開的字 */}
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
                <motion.div className="board-fold" {...SPEC_SCREEN_FOLD}>
                  <div ref={cardRef} className="cardBoard-panel">
                    <WordCard word={openWord} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 還不能動的原因 & 我們先定的：有才顯示 */}
        <Notes asks={asks} words={words} decided={decided} />

        {/* 全部列出來 */}
        <div>
          <button
            type="button"
            className="board-more"
            aria-expanded={isAllOpen}
            aria-controls={allId}
            onClick={() => setIsAllOpen((prev) => !prev)}
          >
            全部列出來：要改的 {count} 個字
            <i className="board-moreArrow" />
          </button>
          <div id={allId}>
            <AnimatePresence initial={false}>
              {isAllOpen && (
                <motion.div className="board-fold" {...SPEC_SCREEN_FOLD}>
                  <AllWords groups={groups} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </BoardContext.Provider>
  )
}

export default CardBoard
