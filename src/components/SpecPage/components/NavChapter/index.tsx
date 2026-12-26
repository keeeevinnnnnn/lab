import { SPEC_NAV_GROUP_FOLD, SPEC_NAV_MOVE } from "../../animations"
import type { SpecSection } from "../../types"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"

type NavChapterProps = {
  /** 這一章的內容 */
  section: SpecSection
  /** 正在讀這一章 */
  isActive: boolean
  /** 章節選中底的 layoutId，整個導覽共用一個 */
  layoutId: string
  /** 點章節 → 捲到那一章 */
  onSelect: (no: string) => void
  /** 跳到某個小節 */
  onJump: (no: string) => void
}

/** 導覽的一章：章節鈕 → 正在讀的那一章列出每個小節，其他章只列我們整理的小節 */
const NavChapter = ({
  section,
  isActive,
  layoutId,
  onSelect,
  onJump,
}: NavChapterProps) => {
  /** 列在章節鈕下面的小節 */
  const items = section.items.filter((item) =>
    isActive ? !item.isLegacy : item.isDigest,
  )

  return (
    <>
      <MotionButton
        className={clsx(
          "specPage-chapter",
          isActive && "specPage-chapter--active",
        )}
        onClick={() => onSelect(section.no)}
      >
        {isActive && (
          <motion.span
            className="specPage-chapterBg"
            layoutId={layoutId}
            layoutDependency={section.no}
            transition={SPEC_NAV_MOVE}
          />
        )}
        <Spotlight />
        <span className="specPage-chapterNo">{section.no}</span>
        <span className="specPage-chapterText">
          <span className="specPage-chapterName">{section.title}</span>
          <span
            className={clsx(
              "specPage-chapterChange",
              section.tone === "ask" && "specPage-chapterChange--ask",
            )}
          >
            {section.change}
          </span>
        </span>
      </MotionButton>

      {/* 小節入口 */}
      <AnimatePresence initial={false}>
        {items.length > 0 && (
          <motion.div
            key={isActive ? "all" : "digest"}
            className="specPage-digestFold"
            {...SPEC_NAV_GROUP_FOLD}
          >
            <div className="specPage-digests">
              {items.map((item) => (
                <MotionButton
                  key={item.no}
                  className="specPage-digest"
                  onClick={() => onJump(item.no)}
                >
                  <span className="specPage-digestNo">{item.no}</span>
                  {item.title}
                </MotionButton>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default NavChapter
