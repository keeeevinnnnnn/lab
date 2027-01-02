import { DECK_POP } from "../../animations"
import { SPEC_DECK_MENU_ROW } from "../../constants"
import type { SpecDeckZone } from "../../types"
import styles from "./index.module.scss"
import clsx from "clsx"
import { motion } from "framer-motion"
import { forwardRef, memo } from "react"

type MenuProps = {
  zone: SpecDeckZone
  /** 正在看哪一章 */
  chapterNo?: string
  onEnter: () => void
  onLeave: () => void
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 某一類的章節清單，從頂列往下打開 */
const Menu = memo(
  forwardRef<HTMLDivElement, MenuProps>(
    ({ zone, chapterNo, onEnter, onLeave, onOpen }, ref) => (
      <div
        ref={ref}
        className={styles.deckMenu}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
      >
        <motion.div
          className={clsx(
            "deckMenu-list",
            zone.chapters.length > SPEC_DECK_MENU_ROW && "deckMenu-list--many",
          )}
          {...DECK_POP}
        >
          {zone.chapters.map(({ no, title, change, items, stop }) => (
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
              <span>{change}</span>
              {/* 先別動 */}
              {stop && <i aria-label={stop} />}
            </button>
          ))}
        </motion.div>
      </div>
    ),
  ),
)

Menu.displayName = "Menu"

export default Menu
