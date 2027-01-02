import { DECK_BTN_HOVER, DECK_POP } from "../../animations"
import type { SpecDeckHold } from "../../types"
import useDismiss from "../../useDismiss"
import Icon from "../Icon"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useRef, useState } from "react"

type HoldsProps = {
  holds: SpecDeckHold[]
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 先別動的幾件：平常是一顆鈕，點了才列出來；一件都沒有就不顯示 */
const Holds = memo(({ holds, onOpen }: HoldsProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const handleToggle = useMemoizedFn(() => setIsOpen(!isOpen))
  const handleClose = useMemoizedFn(() => setIsOpen(false))
  useDismiss(isOpen, [rootRef], handleClose)

  /** 點一件 → 收起並打開那一節 */
  const handlePick = useMemoizedFn((no: string) => {
    handleClose()
    onOpen(no)
  })

  if (holds.length === 0) return null

  return (
    <div ref={rootRef} className={styles.deckHolds}>
      <MotionButton
        className={clsx("deckPitch-btn", isOpen && "deckHolds-btn--open")}
        whileHover={DECK_BTN_HOVER}
        onClick={handleToggle}
      >
        <i className="deckHolds-dot" />
        先別動的 {holds.length} 件
        <Icon name="down" className="deckHolds-arrow" />
      </MotionButton>

      <AnimatePresence>
        {isOpen && (
          <motion.div className="deckHolds-list" {...DECK_POP}>
            {holds.map(({ text, who, go }) => (
              <button
                key={text}
                type="button"
                className="deckHolds-item"
                onClick={() => handlePick(go)}
              >
                <b>{text}</b>
                <span>等{who}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})

Holds.displayName = "Holds"

export default Holds
