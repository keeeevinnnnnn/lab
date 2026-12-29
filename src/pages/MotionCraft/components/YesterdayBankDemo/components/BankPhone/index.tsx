import type { YesterdayPhase } from "../../../YesterdayClaimDemo/constants"
import BankWindow from "../BankWindow"
import styles from "./index.module.scss"
import clsx from "clsx"
import { range } from "lodash"
import { forwardRef, memo } from "react"

type BankPhoneProps = {
  /** 補領多少 */
  amount: number
  /** 走到哪一步 */
  phase: YesterdayPhase
  /** 沒領到 */
  isFailed: boolean
  /** 按 Claim */
  onClaim: () => void
  /** 按 View Bonus & Missions */
  onView: () => void
  /** 按右上角關閉 */
  onClose: () => void
}

/** 手機畫面：首頁 → 壓暗 → 昨日獎金補領的窗 → 沒領到的提示 */
const BankPhone = memo(
  forwardRef<HTMLDivElement, BankPhoneProps>(
    ({ amount, phase, isFailed, onClaim, onView, onClose }, ref) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.bankPhone,
          phase === "closed" && styles["bankPhone--closed"],
          isFailed && styles["bankPhone--failed"],
        )}
      >
        <div className="bankPhone-view">
          {/* 首頁 */}
          <div className="bankPhone-home">
            <i className="bankPhone-bar" />
            <i className="bankPhone-banner" />
            {range(9).map((index) => (
              <i key={index} className="bankPhone-tile" />
            ))}
          </div>
          {/* 壓暗 */}
          <i className="bankPhone-mask" />
          <div className="bankPhone-dialog">
            <BankWindow
              amount={amount}
              phase={phase}
              onClaim={onClaim}
              onView={onView}
              onClose={onClose}
            />
          </div>
          {/* 沒領到的提示 */}
          <span role="status" className="bankPhone-toast">
            Claim failed, please try again later
          </span>
        </div>
      </div>
    ),
  ),
)

export default BankPhone
