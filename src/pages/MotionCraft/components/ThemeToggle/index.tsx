import { THEME_TOGGLE_HOVER, THEME_TOGGLE_TAP } from "./animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import useLabTheme from "@/hooks/useLabTheme"
import clsx from "clsx"
import { memo } from "react"

/** 深淺切換：太陽是淺色、月亮是深色，撥片停在目前那一邊 */
const ThemeToggle = memo(() => {
  /** 目前的主題與切換 */
  const { theme, toggleTheme } = useLabTheme()

  return (
    <MotionButton
      className={clsx(styles.themeToggle, styles[theme])}
      aria-label={theme === "dark" ? "換成淺色" : "換成深色"}
      whileHover={THEME_TOGGLE_HOVER}
      whileTap={THEME_TOGGLE_TAP}
      onClick={toggleTheme}
    >
      {/* 撥片 */}
      <span className="themeToggle-thumb" />
      {/* 太陽 */}
      <svg
        className="themeToggle-icon themeToggle-icon--sun"
        viewBox="0 0 16 16"
      >
        <circle cx="8" cy="8" r="2.8" />
        <path d="M8 1.2v1.6M8 13.2v1.6M1.2 8h1.6M13.2 8h1.6M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1" />
      </svg>
      {/* 月亮 */}
      <svg
        className="themeToggle-icon themeToggle-icon--moon"
        viewBox="0 0 16 16"
      >
        <path d="M13.4 9.6A5.6 5.6 0 0 1 6.4 2.6a5.6 5.6 0 1 0 7 7z" />
      </svg>
    </MotionButton>
  )
})

export default ThemeToggle
