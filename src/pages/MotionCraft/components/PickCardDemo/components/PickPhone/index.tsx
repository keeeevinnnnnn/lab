import TaskCard from "../../../ClaimCoinDemo/components/TaskCard"
import { formatPickAmount } from "../../constants"
import styles from "./index.module.scss"
import clsx from "clsx"
import { forwardRef, memo, type ReactNode } from "react"

type PickPhoneProps = {
  /** 窗關掉了 */
  isClosed?: boolean
  /** 今天領到多少，還沒領就是 0 */
  total?: number
  /** 沒領到 */
  isFailed?: boolean
  /** 對照頁的小格：只露出牌與結果那一塊 */
  isMini?: boolean
  /** 小格改成從上面的獎金露到下面的結算金額 */
  isMiniTall?: boolean
  /** 放在活動頁上面的窗 */
  children: ReactNode
}

/** 手機畫面：活動頁（看板 & 任務卡）→ 壓暗 → 窗 → 沒領到的提示 */
const PickPhone = memo(
  forwardRef<HTMLDivElement, PickPhoneProps>(
    ({ isClosed, total = 0, isFailed, isMini, isMiniTall, children }, ref) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.pickPhone,
          isClosed && styles["pickPhone--closed"],
          isFailed && styles["pickPhone--failed"],
          isMini && styles["pickPhone--mini"],
          isMini && isMiniTall && styles["pickPhone--tall"],
        )}
      >
        <div className="pickPhone-view">
          {/* 活動頁：看板 & 任務卡 */}
          {!isMini && (
            <>
              <div className="pickPhone-board">
                <span className="pickPhone-figure" />
                <span className="pickPhone-total">
                  {formatPickAmount(total)}
                </span>
              </div>
              <div className="pickPhone-card">
                <TaskCard phase={total ? "claimed" : "idle"}>
                  <span className="taskCard-btn" />
                </TaskCard>
              </div>
            </>
          )}
          {/* 壓暗 */}
          <i className="pickPhone-mask" />
          {children}
          {/* 沒領到的提示 */}
          <span
            role={isMini ? undefined : "status"}
            className="pickPhone-toast"
          >
            Claim failed, please try again
          </span>
        </div>
      </div>
    ),
  ),
)

export default PickPhone
