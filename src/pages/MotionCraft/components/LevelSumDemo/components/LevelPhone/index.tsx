import ClaimAllPhone from "../../../ClaimAllDemo/components/ClaimAllPhone"
import type { ClaimAllPhase } from "../../../ClaimAllDemo/constants"
import { getLevelShares, type LevelWay } from "../../constants"
import LevelMarks, { getLevelImage } from "../LevelMarks"
import styles from "./index.module.scss"
import clsx from "clsx"
import { type CSSProperties, forwardRef, memo, useMemo } from "react"

type LevelPhoneProps = {
  /** 放哪幾種等級標籤，播的時候只有一種會出現 */
  ways: LevelWay[]
  /** 領到哪幾關 */
  levels: number[]
  /** 走到哪一步 */
  phase?: ClaimAllPhase
  /** 對照頁的小格 */
  isMini?: boolean
  /** 按領取全部，不給就只是一張圖 */
  onClaim?: () => void
  /** 按 CONFIRM，不給就只是一張圖 */
  onConfirm?: () => void
}

/** 手機畫面：跟一鍵領取同一支，任務卡與窗裡的等級標籤照領到的關卡換 */
const LevelPhone = memo(
  forwardRef<HTMLDivElement, LevelPhoneProps>(
    ({ ways, levels, isMini, ...props }, ref) => {
      /** 每一關各領多少 */
      const shares = useMemo(() => getLevelShares(levels), [levels])
      /** 露出來的三張任務卡是第幾關 */
      const images = Object.fromEntries(
        levels
          .slice(0, 3)
          .map((level, index) => [
            `--card-level-${index + 1}`,
            `url("${getLevelImage(level)}")`,
          ]),
      )

      return (
        <div
          className={clsx(
            styles.levelPhone,
            isMini && styles["levelPhone--mini"],
          )}
          style={images as CSSProperties}
        >
          <ClaimAllPhone ref={ref} shares={shares} isMini={isMini} {...props}>
            {ways.map((way) => (
              <LevelMarks key={way} way={way} levels={levels} shares={shares} />
            ))}
          </ClaimAllPhone>
        </div>
      )
    },
  ),
)

export default LevelPhone
