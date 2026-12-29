import { CLAIM_COIN_BTN_HOVER } from "../../animations"
import {
  CLAIM_COIN_MISSIONS,
  CLAIM_COIN_TODAY,
  CLAIM_COIN_TODAY_AFTER,
  CLAIM_COIN_UNCLAIMED,
  type ClaimCoinPhase,
} from "../../constants"
import MissionBoard from "../MissionBoard"
import MissionCard from "../MissionCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { forwardRef, memo } from "react"

type ClaimScreenProps = {
  /** 任務卡的階段 */
  phase?: ClaimCoinPhase
  /** 沒領到 */
  isFailed?: boolean
  /** 對照頁的小格：只露出領取鈕那一塊 */
  isMini?: boolean
  /** 按領取，不給就只是一張圖 */
  onClaim?: () => void
}

/** 手機畫面：看板 → 任務卡 → 沒領到的提示 */
const ClaimScreen = memo(
  forwardRef<HTMLDivElement, ClaimScreenProps>(
    ({ phase = "idle", isFailed, isMini, onClaim }, ref) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.claimScreen,
          isMini && styles["claimScreen--mini"],
        )}
      >
        <div className="claimScreen-view">
          {/* 看板：今天領到的金額 */}
          {!isMini && (
            <MissionBoard
              from={
                phase === "claimed" ? CLAIM_COIN_TODAY_AFTER : CLAIM_COIN_TODAY
              }
              to={CLAIM_COIN_TODAY_AFTER}
              unclaimed={CLAIM_COIN_UNCLAIMED}
              isClaimed={phase === "claimed"}
            />
          )}
          {/* 任務卡 & 領取鈕 */}
          <div className="claimScreen-card">
            <MissionCard mission={CLAIM_COIN_MISSIONS[0]} phase={phase}>
              {onClaim ? (
                <MotionButton
                  className="taskCard-btn"
                  disabled={phase === "claimed"}
                  whileHover={CLAIM_COIN_BTN_HOVER}
                  onClick={onClaim}
                >
                  Claim
                </MotionButton>
              ) : (
                <span className="taskCard-btn">Claim</span>
              )}
            </MissionCard>
          </div>
          {/* 沒領到的提示 */}
          {!isMini && (
            <span
              role="status"
              className={clsx(
                "claimScreen-toast",
                isFailed && "claimScreen-toast--on",
              )}
            >
              Claim failed, please try again
            </span>
          )}
        </div>
      </div>
    ),
  ),
)

export default ClaimScreen
