import { SPEC_DECK_MENU_MS } from "../../constants"
import type { SpecDeckBrief, SpecDeckPage, SpecDeckZone } from "../../types"
import useDismiss from "../../useDismiss"
import Icon from "../Icon"
import Menu from "../Menu"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import type { SpecLang, SpecTheme } from "@/components/SpecPage/types"
import { useMemoizedFn, useUnmount } from "ahooks"
import clsx from "clsx"
import { AnimatePresence } from "framer-motion"
import { memo, useRef, useState } from "react"

type HeadProps = {
  brief: SpecDeckBrief
  zones: SpecDeckZone[]
  /** 正在看哪一頁，首頁沒有 */
  page?: SpecDeckPage
  /** 從哪一節跳過來的 */
  from: string | null
  /** 找的是字，還是章節 */
  hasWords: boolean
  theme: SpecTheme
  lang: SpecLang
  /** 首頁滑到哪一類，滑開就沒有 */
  onLit: (zone?: number) => void
  onBack: () => void
  /** 打開某一節 */
  onOpen: (no: string) => void
  onFind: () => void
  onToggleTheme: () => void
  onToggleLang: () => void
}

/** 頂列：這一頁是什麼 → 章節的分類 → 繁簡、深淺、找字；首頁與打開後是同一條 */
const Head = memo(
  ({
    brief,
    zones,
    page,
    from,
    hasWords,
    theme,
    lang,
    onLit,
    onBack,
    onOpen,
    onFind,
    onToggleTheme,
    onToggleLang,
  }: HeadProps) => {
    /** 打開了哪一類的章節清單 */
    const [openZone, setOpenZone] = useState<number>()
    const barRef = useRef<HTMLElement>(null)
    const menuRef = useRef<HTMLDivElement>(null)
    /** 等一下才打開或收起 */
    const timerRef = useRef<number>()

    useUnmount(() => window.clearTimeout(timerRef.current))

    const isHome = !page
    /** 正在看哪一章 */
    const chapterNo = page?.section.no
    const zone = openZone === undefined ? undefined : zones[openZone]
    const backLabel = from ? `回到 ${from}` : "回到全部章節"

    /** 過一下才換成某一類的清單，沒有就是收起 */
    const showMenu = useMemoizedFn((next: number | undefined, wait: number) => {
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setOpenZone(next), wait)
    })
    const handleMenuKeep = useMemoizedFn(() =>
      window.clearTimeout(timerRef.current),
    )
    const handleMenuLeave = useMemoizedFn(() =>
      showMenu(undefined, SPEC_DECK_MENU_MS.close),
    )
    const handleMenuClose = useMemoizedFn(() => showMenu(undefined, 0))
    useDismiss(!!zone, [barRef, menuRef], handleMenuClose)

    /** 滑到某一類 → 首頁亮那一類，打開後才打開清單 */
    const handleZoneEnter = useMemoizedFn((index: number) => {
      if (isHome) return onLit(index)
      const { open, swap } = SPEC_DECK_MENU_MS
      showMenu(index, zone ? swap : open)
    })
    const handleZoneLeave = useMemoizedFn(() => {
      if (isHome) onLit(undefined)
    })

    /** 點某一類 → 首頁打開那一類的第一章，打開後切換清單 */
    const handleZoneClick = useMemoizedFn((index: number) => {
      const first = zones[index]?.chapters[0]?.items[0]
      if (isHome && first) return onOpen(first.no)
      showMenu(openZone === index ? undefined : index, 0)
    })

    /** 點清單裡的一章 → 收起清單並打開 */
    const handlePick = useMemoizedFn((no: string) => {
      handleMenuClose()
      onOpen(no)
    })

    const handleFind = useMemoizedFn(() => {
      handleMenuClose()
      onFind()
    })

    return (
      <div className={styles.deckHead}>
        {/* 玻璃底 */}
        <div className="deckHead-glass" />

        <header
          ref={barRef}
          className="deckHead-bar"
          data-deck-part="head"
          onPointerEnter={handleMenuKeep}
          onPointerLeave={handleMenuLeave}
        >
          {/* 首頁是規格的名稱，打開後是這一章這一節 & 返回 */}
          {page ? (
            <button
              type="button"
              className="deckHead-id deckHead-id--back"
              aria-label={backLabel}
              title={backLabel}
              onClick={onBack}
            >
              <span className="deckHead-mark">
                <Icon name="back" />
              </span>
              <span className="deckHead-name">
                <b>{page.section.title}</b>
                <span>{`${page.item.no} ${page.item.title}`}</span>
              </span>
            </button>
          ) : (
            <div className="deckHead-id">
              <span className="deckHead-mark">
                <Icon name="layers" />
              </span>
              <span className="deckHead-name">
                <b>{brief.name}</b>
                <span>{brief.sub}</span>
              </span>
            </div>
          )}

          {/* 章節的分類：兩類以上才顯示 */}
          <nav className="deckHead-zones">
            {zones.length > 1 &&
              zones.map(({ title, chapters }, i) => {
                const asks = chapters.reduce((sum, it) => sum + it.asks, 0)
                return (
                  <button
                    key={title}
                    type="button"
                    className={clsx(
                      "deckHead-zone",
                      openZone === i && "deckHead-zone--open",
                      chapters.some(({ no }) => no === chapterNo) &&
                        "deckHead-zone--here",
                    )}
                    aria-expanded={openZone === i}
                    onPointerEnter={() => handleZoneEnter(i)}
                    onPointerLeave={handleZoneLeave}
                    onClick={() => handleZoneClick(i)}
                  >
                    {title}
                    {asks > 0 && <i className="deckHead-asks">{asks} 題</i>}
                  </button>
                )
              })}
          </nav>

          {/* 繁簡 & 深淺 & 找字 */}
          <div className="deckHead-tools">
            <button
              type="button"
              className="deckHead-tool"
              aria-label={lang === "cn" ? "換成繁體" : "換成簡體"}
              onClick={onToggleLang}
            >
              {lang === "cn" ? "简" : "繁"}
            </button>
            <button
              type="button"
              className="deckHead-tool"
              aria-label={theme === "dark" ? "換成淺色" : "換成深色"}
              onClick={onToggleTheme}
            >
              <Icon name={theme === "dark" ? "moon" : "sun"} />
            </button>
            <MotionButton className="deckHead-find" onClick={handleFind}>
              <Icon name="search" />
              {hasWords ? "找一個字" : "找內容"}
            </MotionButton>
          </div>
        </header>

        {/* 某一類的章節清單 */}
        <AnimatePresence>
          {zone && (
            <Menu
              key="menu"
              ref={menuRef}
              zone={zone}
              chapterNo={chapterNo}
              onEnter={handleMenuKeep}
              onLeave={handleMenuLeave}
              onOpen={handlePick}
            />
          )}
        </AnimatePresence>
      </div>
    )
  },
)

Head.displayName = "Head"

export default Head
