import type { SpecDeckPage, SpecDeckZone } from "../../types"
import useDismiss from "../../useDismiss"
import Icon from "../Icon"
import Menu from "../Menu"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import { AnimatePresence } from "framer-motion"
import { memo, useRef, useState } from "react"

type TitleProps = {
  zones: SpecDeckZone[]
  /** 正在看哪一頁 */
  page: SpecDeckPage
  /** 從哪一節跳過來的 */
  from: string | null
  onBack: () => void
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 打開後的頂列左邊：返回 → 章名，點了列出全部章節 → 這一節的名稱 */
const Title = memo(({ zones, page, from, onBack, onOpen }: TitleProps) => {
  /** 全部章節打開了 */
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const handleToggle = useMemoizedFn(() => setIsMenuOpen(!isMenuOpen))
  const handleClose = useMemoizedFn(() => setIsMenuOpen(false))
  useDismiss(isMenuOpen, [rootRef], handleClose)

  const { section, item } = page
  const backLabel = from ? `回到 ${from}` : "回到全部章節"

  /** 點面板裡的一章 → 收起面板並打開 */
  const handlePick = useMemoizedFn((no: string) => {
    handleClose()
    onOpen(no)
  })

  return (
    <div ref={rootRef} className={styles.deckTitle}>
      {/* 返回 */}
      <button
        type="button"
        className="deckTitle-back"
        aria-label={backLabel}
        title={backLabel}
        onClick={onBack}
      >
        <Icon name="back" />
      </button>

      {/* 章名 */}
      <button
        type="button"
        className="deckTitle-chapter"
        aria-expanded={isMenuOpen}
        title="全部章節"
        onClick={handleToggle}
      >
        <b>{section.title}</b>
        <Icon name="down" />
      </button>

      {/* 這一節 */}
      <span className="deckTitle-item">
        <em>{item.no}</em>
        {item.title}
      </span>

      {/* 全部章節 */}
      <AnimatePresence>
        {isMenuOpen && (
          <Menu
            key="menu"
            zones={zones}
            chapterNo={section.no}
            onOpen={handlePick}
          />
        )}
      </AnimatePresence>
    </div>
  )
})

Title.displayName = "Title"

export default Title
