import { SPEC_NAV_GROUP_FOLD, SPEC_NAV_MOVE } from "../../animations"
import {
  getSpecNavParts,
  getSpecNavRange,
  SPEC_NAV_FOLD_MS,
  SPEC_OVERVIEW_NO,
} from "../../constants"
import type { SpecLang, SpecSection, SpecTheme } from "../../types"
import CopyText from "../CopyText"
import NavChapter from "../NavChapter"
import LangToggle from "@/components/LangToggle"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import ThemeToggle from "@/components/ThemeToggle"
import { SHELL_ENTER_LEFT } from "@/constant/shellMotion"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useId, useMemo, useRef, useState } from "react"

type NavProps = {
  /** 標題上方小字 */
  kicker: string
  title: string
  /** 標題下方一行 */
  lead: string
  /** 規格內容 */
  sections: SpecSection[]
  /** 開頭總覽：名稱與複製全文用的純文字，沒有就不列 */
  overview?: { title: string; copy: string }
  /** 讀到哪一章 */
  activeNo: string | undefined
  theme: SpecTheme
  lang: SpecLang
  onToggleTheme: () => void
  onToggleLang: () => void
  /** 點章節 → 捲到那一章 */
  onSelect: (no: string) => void
  /** 跳到某個小節 */
  onJump: (no: string) => void
}

/** 章節導覽：標題與切換 → 複製全文 → 章節，進分類的收在分類底下。用在每一種規格書外殼 */
const Nav = ({
  kicker,
  title,
  lead,
  sections,
  overview,
  activeNo,
  theme,
  lang,
  onToggleTheme,
  onToggleLang,
  onSelect,
  onJump,
}: NavProps) => {
  /** 導覽裡打開的分類，進頁面只開第一個 */
  const [openGroups, setOpenGroups] = useState(() =>
    sections.flatMap((section) => section.group ?? []).slice(0, 1),
  )
  /** 上一次畫的時候讀到哪一章 */
  const [seenNo, setSeenNo] = useState(activeNo)
  /** 章節導覽 */
  const navRef = useRef<HTMLElement>(null)
  /** 章節導覽的選中底 */
  const layoutId = useId()
  /** 導覽照分類切成的幾段 */
  const navParts = useMemo(() => getSpecNavParts(sections), [sections])
  /** 正在看開頭總覽 */
  const isOverview = activeNo === SPEC_OVERVIEW_NO

  // 讀到另一章 → 它的分類收著就打開
  if (seenNo !== activeNo) {
    setSeenNo(activeNo)
    const group = sections.find((section) => section.no === activeNo)?.group
    if (group && !openGroups.includes(group)) {
      setOpenGroups([...openGroups, group])
    }
  }

  // 選中的章換了 → 導覽放不下時把它捲進來，分類剛展開的等展開完再對一次
  useEffect(() => {
    const reveal = () =>
      navRef.current
        ?.querySelector(".specPage-chapter--active")
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    reveal()
    const timer = window.setTimeout(reveal, SPEC_NAV_FOLD_MS)
    return () => window.clearTimeout(timer)
  }, [activeNo])

  /** 點分類 → 展開或收起 */
  const handleToggleGroup = useMemoizedFn((group: string) =>
    setOpenGroups((prev) =>
      prev.includes(group)
        ? prev.filter((item) => item !== group)
        : [...prev, group],
    ),
  )

  return (
    <motion.nav ref={navRef} className="specPage-nav" {...SHELL_ENTER_LEFT}>
      {/* 小字 & 繁簡、深淺切換 */}
      <div className="specPage-navTop">
        <span className="specPage-kicker">{kicker}</span>
        <div className="specPage-navToggles">
          <LangToggle lang={lang} onToggle={onToggleLang} />
          <ThemeToggle theme={theme} skin="shell" onToggle={onToggleTheme} />
        </div>
      </div>
      <h1 className="specPage-title">{title}</h1>
      <p className="specPage-lead">{lead}</p>
      <CopyText title={title} sections={sections} intro={overview?.copy} />

      {/* 開頭總覽 → 章節：不進分類的直接列，進分類的收在分類底下 */}
      <div className="specPage-chapters">
        {overview && (
          <MotionButton
            className={clsx(
              "specPage-chapter",
              isOverview && "specPage-chapter--active",
            )}
            onClick={() => onSelect(SPEC_OVERVIEW_NO)}
          >
            {isOverview && (
              <motion.span
                className="specPage-chapterBg"
                layoutId={layoutId}
                layoutDependency={SPEC_OVERVIEW_NO}
                transition={SPEC_NAV_MOVE}
              />
            )}
            <Spotlight />
            <span className="specPage-chapterText">
              <span className="specPage-chapterName">{overview.title}</span>
            </span>
          </MotionButton>
        )}

        {navParts.map((part) => {
          const { group } = part
          const chapters = part.sections.map((section) => (
            <NavChapter
              key={section.no}
              section={section}
              isActive={section.no === activeNo}
              layoutId={layoutId}
              onSelect={onSelect}
              onJump={onJump}
            />
          ))
          if (!group) return chapters
          const isOpen = openGroups.includes(group)
          const isCurrent = part.sections.some(
            (section) => section.no === activeNo,
          )

          return (
            <div
              key={group}
              className={clsx(
                "specPage-group",
                isCurrent && "specPage-group--current",
              )}
            >
              {/* 分類名稱 & 章號範圍 */}
              <MotionButton
                className={clsx(
                  "specPage-groupHead",
                  isOpen && "specPage-groupHead--open",
                  isCurrent && !isOpen && "specPage-groupHead--here",
                )}
                onClick={() => handleToggleGroup(group)}
              >
                <i className="specPage-groupArrow" />
                <span className="specPage-groupName">{group}</span>
                <span className="specPage-groupRange">
                  {getSpecNavRange(part.sections)}
                </span>
              </MotionButton>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="body"
                    className="specPage-groupFold"
                    {...SPEC_NAV_GROUP_FOLD}
                  >
                    <div className="specPage-groupBody">{chapters}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </motion.nav>
  )
}

export default Nav
