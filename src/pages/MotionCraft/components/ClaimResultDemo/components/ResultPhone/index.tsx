import type { ResultMission, ResultPhase } from "../../constants"
import ClaimCharge from "../ClaimCharge"
import MissionPage from "../MissionPage"
import ResultWindow from "../ResultWindow"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { forwardRef, memo } from "react"

type ResultPhoneProps = {
  /** 可以領的那一張任務卡 */
  mission: ResultMission
  /** 走到哪一步 */
  phase?: ResultPhase
  /** 沒領到 */
  isFailed?: boolean
  /** 對照頁的小格：整支手機縮小 */
  isMini?: boolean
  /** 按領取，不給就不能按 */
  onClaim?: () => void
  /** 結果窗開著時點任一處，不給就不能點 */
  onClose?: () => void
}

/** 手機畫面：獎勵中心 → 壓暗 → 等結果的領取鈕 → 結果窗 → 沒領到的提示 */
const ResultPhone = memo(
  forwardRef<HTMLDivElement, ResultPhoneProps>(
    ({ mission, phase = "idle", isFailed, isMini, onClaim, onClose }, ref) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.resultPhone,
          phase === "waiting" && styles["resultPhone--waiting"],
          phase === "claimed" && styles["resultPhone--claimed"],
          isFailed && styles["resultPhone--failed"],
          isMini && styles["resultPhone--mini"],
        )}
      >
        <div className="resultPhone-view">
          <MissionPage mission={mission} onClaim={onClaim} />
          {/* 壓暗 */}
          <i className="resultPhone-mask" />
          {/* 等結果的領取鈕 */}
          <ClaimCharge />
          {/* 結果窗 */}
          <div className="resultPhone-dialog">
            <ResultWindow amount={mission.reward} />
          </div>
          {/* 結果窗開著時，點任一處收掉；沒領到就讓出來給領取鈕 */}
          {onClose && phase !== "idle" && phase !== "back" && (
            <MotionButton className="resultPhone-tap" onClick={onClose} />
          )}
          {/* 沒領到的提示 */}
          <span role="status" className="resultPhone-toast">
            Claim failed, please try again
          </span>
        </div>
      </div>
    ),
  ),
)

export default ResultPhone
