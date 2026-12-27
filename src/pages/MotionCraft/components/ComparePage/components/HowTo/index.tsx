import { pressCompareKey } from "../../animations"
import { COMPARE_HOW_TO } from "../../constants"
import styles from "./index.module.scss"
import { useEventListener, useUpdateEffect } from "ahooks"
import { memo, useRef } from "react"

type HowToProps = {
  /** 開頁自動播完了，中途沒有人動手 */
  isIntroOver: boolean
}

/** 操作說明：要按的鍵 & 會怎樣 */
const HowTo = memo(({ isIntroOver }: HowToProps) => {
  /** 每一顆鍵帽 */
  const capMapRef = useRef<Record<string, HTMLElement | null>>({})

  // 還沒有人動手 → 示範一輪
  useUpdateEffect(() => {
    Object.values(capMapRef.current).forEach(pressCompareKey)
  }, [isIntroOver])
  // 按了鍵盤 → 畫面上同一顆也按下
  useEventListener("keydown", ({ key, repeat }: KeyboardEvent) => {
    if (!repeat) pressCompareKey(capMapRef.current[key])
  })

  return (
    <div className={styles.howTo}>
      {COMPARE_HOW_TO.map(({ keys, text }) => (
        <span key={text} className="howTo-item">
          {keys.map(({ value, label, icon }) => (
            <kbd key={value} className="howTo-key">
              <span
                ref={(node) => {
                  capMapRef.current[value] = node
                }}
                className="howTo-cap"
              >
                {icon ? (
                  <svg
                    className="howTo-icon"
                    viewBox="0 0 16 16"
                    role="img"
                    aria-label={label}
                  >
                    <path d={icon} />
                  </svg>
                ) : (
                  label
                )}
              </span>
            </kbd>
          ))}
          {text}
        </span>
      ))}
    </div>
  )
})

export default HowTo
