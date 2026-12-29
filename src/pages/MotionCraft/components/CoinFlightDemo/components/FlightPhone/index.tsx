import MissionBoard from "../../../ClaimCoinDemo/components/MissionBoard"
import MissionCard from "../../../ClaimCoinDemo/components/MissionCard"
import {
  CLAIM_COIN_MISSIONS,
  type ClaimCoinPhase,
} from "../../../ClaimCoinDemo/constants"
import { COIN_FLIGHT_CARD_TOPS } from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { forwardRef, memo } from "react"

type FlightPhoneProps = {
  /** 看板的金額從多少到多少 */
  from: number
  to: number
  /** 還能領的金額，領之前 & 領之後 */
  unclaimed: [before: number, after: number]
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
    ({ from, to, unclaimed, phases, isMini, claimable, onClaim }, ref) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.flightPhone,
          isMini && styles["flightPhone--mini"],
        )}
      >
        <div className="flightPhone-view">
          {/* 看板：還能領的 & 今天領到的金額 */}
          <MissionBoard from={from} to={to} unclaimed={unclaimed} />
          {/* 金幣的路線 */}
          {isMini && (
            <svg className="flightPhone-trace" viewBox="0 0 390 600">
              <path />
            </svg>
          )}
          {/* 三張任務卡 */}
          {CLAIM_COIN_MISSIONS.map((mission, index) => {
            const phase = phases?.[index] ?? "idle"
            const isClaimable = claimable === undefined || claimable === index
            return (
              <div
                key={mission.level}
                data-card={index}
                className={clsx(
                  "flightPhone-card",
                  !isClaimable && "flightPhone-card--rest",
                )}
                style={{ top: COIN_FLIGHT_CARD_TOPS[index] }}
              >
                <MissionCard mission={mission} phase={phase}>
                  {onClaim && isClaimable ? (
                    <MotionButton
                      className="taskCard-btn"
                      disabled={phase !== "idle"}
                      onClick={() => onClaim(index)}
                    >
                      Claim
                    </MotionButton>
                  ) : (
                    <span className="taskCard-btn flightPhone-btnStill">
                      Claim
                    </span>
                  )}
                </MissionCard>
              </div>
            )
          })}
        </div>
      </div>
    ),
  ),
)

export default FlightPhone
