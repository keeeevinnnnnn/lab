import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import {
  THEME_TOGGLE_HOVER,
  THEME_TOGGLE_TAP,
} from "@/components/ThemeToggle/animations"
import clsx from "clsx"
import { memo } from "react"

type LangToggleProps = {
  /**
   * 目前的文字：
   * tw → 繁體
   * cn → 簡體
   **/
  lang: "tw" | "cn"
  /** 換成另一種 */
  onToggle: () => void
}

/** 繁簡切換：撥片停在目前那一邊，長相跟深淺切換同一套 */
const LangToggle = memo(({ lang, onToggle }: LangToggleProps) => (
  <MotionButton
    className={clsx(styles.langToggle, styles[lang])}
    whileHover={THEME_TOGGLE_HOVER}
    whileTap={THEME_TOGGLE_TAP}
    onClick={onToggle}
  >
    {/* 撥片 */}
    <span className="langToggle-thumb" />
    <span className="langToggle-text langToggle-text--tw">繁</span>
    <span className="langToggle-text langToggle-text--cn">简</span>
  </MotionButton>
))

LangToggle.displayName = "LangToggle"

export default LangToggle
