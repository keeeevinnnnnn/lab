import RewardBoard from "../../../ClaimCoinDemo/components/RewardBoard"
import TaskCard from "../../../ClaimCoinDemo/components/TaskCard"
import type { ClaimCoinPhase } from "../../../ClaimCoinDemo/constants"
import { COIN_FLIGHT_CARD_TOPS } from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { forwardRef, memo } from "react"

type FlightPhoneProps = {
  /** 看板的金額從多少到多少 */
  from: number
  to: number
  /** 三張任務卡各在哪個階段，由上到下 */
  phases?: ClaimCoinPhase[]
  /** 對照頁的小格：整頁縮小，加上金幣的路線 */
  isMini?: boolean
  /** 只有第幾張卡可以按，不給就是全部 */
  claimable?: number
  /** 按了第幾張卡的領取，不給就只是一張圖 */
  onClaim?: (card: number) => void
}

/** 手機畫面：看板 → 金幣的路線 → 三張任務卡 */
const FlightPhone = memo(
  forwardRef<HTMLDivElement, FlightPhoneProps>(
    ({ from, to, phases, isMini, claimable, onClaim }, ref) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.flightPhone,
          isMini && styles["flightPhone--mini"],
        )}
      >
        <div className="flightPhone-view">
          {/* 看板：今天領到的金額 */}
          <RewardBoard from={from} to={to} />
          {/* 金幣的路線 */}
          {isMini && (
            <svg className="flightPhone-trace" viewBox="0 0 390 600">
              <path />
            </svg>
          )}
          {/* 三張任務卡 */}
          {COIN_FLIGHT_CARD_TOPS.map((top, index) => {
            const phase = phases?.[index] ?? "idle"
            const isClaimable = claimable === undefined || claimable === index
            return (
              <div
                key={top}
                data-card={index}
                className={clsx(
                  "flightPhone-card",
                  !isClaimable && "flightPhone-card--rest",
                )}
                style={{ top }}
              >
                <TaskCard phase={phase}>
                  {onClaim && isClaimable ? (
                    <MotionButton
                      className="taskCard-btn"
                      disabled={phase !== "idle"}
                      onClick={() => onClaim(index)}
                    />
                  ) : (
                    <span className="taskCard-btn flightPhone-btnStill" />
                  )}
                </TaskCard>
              </div>
            )
          })}
        </div>
      </div>
    ),
  ),
)

export default FlightPhone
