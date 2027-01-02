import { DECK_POP } from "../../animations"
import { getSpecDeckMenuRows } from "../../constants"
import type { SpecDeckZone } from "../../types"
import styles from "./index.module.scss"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo } from "react"

type MenuProps = {
  zones: SpecDeckZone[]
  /** 正在看哪一章 */
  chapterNo: string
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 全部章節的面板，從章名往下打開：一類一組，寫還有幾題要回答 */
const Menu = memo(({ zones, chapterNo, onOpen }: MenuProps) => {
  /** 一欄放幾章 */
  const rows = getSpecDeckMenuRows(zones)

  return (
    <motion.nav className={styles.deckMenu} aria-label="全部章節" {...DECK_POP}>
      {zones.map(({ title: zoneTitle, chapters }) => {
        const asks = chapters.reduce((sum, chapter) => sum + chapter.asks, 0)
        return (
          <div key={zoneTitle}>
            {/* 這一類 & 幾題要回答 */}
            <p className="deckMenu-title">
              {zoneTitle}
              {asks > 0 && <span>{asks} 題</span>}
            </p>
            {/* 每一章 */}
            <div
              className="deckMenu-list"
              style={{ gridTemplateRows: `repeat(${rows}, auto)` }}
            >
              {chapters.map(({ no, title, items, stop }) => (
                <button
                  key={no}
                  type="button"
                  className={clsx(
                    "deckMenu-item",
                    no === chapterNo && "deckMenu-item--here",
                  )}
                  aria-current={no === chapterNo}
                  onClick={() => items[0] && onOpen(items[0].no)}
                >
                  <em>{no}</em>
                  <b title={title}>{title}</b>
                  {/* 先別動 */}
                  {stop && <i aria-label={`先別動，${stop}`} />}
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </motion.nav>
  )
})

Menu.displayName = "Menu"

export default Menu
