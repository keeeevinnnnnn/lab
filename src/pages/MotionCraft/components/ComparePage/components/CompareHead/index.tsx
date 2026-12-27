import { MOTION_CRAFT_DEMOS } from "../../../../demos"
import HowTo from "../HowTo"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import ThemeToggle from "@/components/ThemeToggle"
import useLabTheme from "@/hooks/useLabTheme"
import { memo } from "react"
import { Link } from "react-router-dom"

type CompareHeadProps = {
  /** 哪一件 */
  name: string
  /** 比較幾種做法 */
  count: number
  /** 開頁自動播完了，中途沒有人動手 */
  isIntroOver: boolean
  /** 回到卡片 */
  onBack: () => void
}

/** 頂列：返回 → 編號 & 名稱 → 操作說明 → 深淺切換 & 看全部 */
const CompareHead = memo(
  ({ name, count, isIntroOver, onBack }: CompareHeadProps) => {
    /** 目前的主題與切換 */
    const { theme, toggleTheme } = useLabTheme()

    /** 這一件排第幾 */
    const index = MOTION_CRAFT_DEMOS.findIndex((demo) => demo.name === name)

    return (
      <header className={styles.compareHead}>
        <MotionButton className="compareHead-back" onClick={onBack}>
          <svg className="compareHead-icon" viewBox="0 0 16 16">
            <path d="M13 8H3.5M7.5 3.5 3 8l4.5 4.5" />
          </svg>
          <span className="compareHead-label">回到卡片</span>
        </MotionButton>
        <span className="compareHead-no">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h1 className="compareHead-title">
          {MOTION_CRAFT_DEMOS[index]?.title}
        </h1>
        <span className="compareHead-sub">{count} 種做法，同一刻一起比</span>
        <HowTo isIntroOver={isIntroOver} />
        {/* 深淺切換 & 看全部 */}
        <div className="compareHead-actions" data-morph="actions">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <Link className="compareHead-all" to="/" state={{ card: name }}>
            <Spotlight />
            <span className="compareHead-allLabel">
              看全部 {MOTION_CRAFT_DEMOS.length} 件
            </span>
          </Link>
        </div>
      </header>
    )
  },
)

export default CompareHead
