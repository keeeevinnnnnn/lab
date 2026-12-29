import type { YesterdayPhase } from "../../constants"
import YesterdayWindow from "../YesterdayWindow"
import styles from "./index.module.scss"
import clsx from "clsx"
import { range } from "lodash"
import { forwardRef, memo } from "react"

type YesterdayPhoneProps = {
  /** 補領多少 */
  amount: number
  /** 走到哪一步 */
  phase: YesterdayPhase
  /** 沒領到 */
  isFailed: boolean
  /** 按 CLAIM */
  onClaim: () => void
  /** 按 VIEW BONUS & MISSIONS */
  onView: () => void
  /** 按右上角關閉 */
  onClose: () => void
}

/** 手機畫面：首頁 → 壓暗 → 昨日獎金補領的窗 → 沒領到的提示 */
const YesterdayPhone = memo(
  forwardRef<HTMLDivElement, YesterdayPhoneProps>(
    ({ amount, phase, isFailed, onClaim, onView, onClose }, ref) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.yesterdayPhone,
          phase === "closed" && styles["yesterdayPhone--closed"],
          isFailed && styles["yesterdayPhone--failed"],
        )}
      >
        <div className="yesterdayPhone-view">
          {/* 首頁 */}
          <div className="yesterdayPhone-home">
            <i className="yesterdayPhone-bar" />
            <i className="yesterdayPhone-banner" />
            {range(9).map((index) => (
              <i key={index} className="yesterdayPhone-tile" />
            ))}
          </div>
          {/* 壓暗 */}
          <i className="yesterdayPhone-mask" />
          <div className="yesterdayPhone-dialog">
            <YesterdayWindow
              amount={amount}
              phase={phase}
              onClaim={onClaim}
              onView={onView}
              onClose={onClose}
            />
          </div>
          {/* 沒領到的提示 */}
          <span role="status" className="yesterdayPhone-toast">
            Claim failed, please try again later
          </span>
        </div>
      </div>
    ),
  ),
)

export default YesterdayPhone
