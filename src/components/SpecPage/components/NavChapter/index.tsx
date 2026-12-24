import type { SpecSection } from "../../types"
import MotionButton from "@/components/MotionButton"
import type { ReactNode } from "react"

type NavChapterProps = {
  /** 這一章的內容 */
  section: SpecSection
  /** 跳到某個小節 */
  onJump: (no: string) => void
  /** 章節那顆鈕 */
  children: ReactNode
}

/** 導覽的一章：章節鈕 → 這一章裡我們整理的小節各一個入口 */
const NavChapter = ({ section, onJump, children }: NavChapterProps) => {
  /** 我們整理的小節 */
  const digests = section.items.filter((item) => item.isDigest)

  return (
    <>
      {children}
      {digests.length > 0 && (
        <div className="specPage-digests">
          {digests.map((item) => (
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
      )}
    </>
  )
}

export default NavChapter
