import type { CompareSceneProps } from "../../../../ComparePage/types"
import TaskCard from "../../../components/TaskCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { memo } from "react"

/** 手機畫面：今日獎勵看板 → 任務卡 → 沒領到的提示；小格只露出領取鈕那一塊 */
const ClaimScene = memo(({ isMini, onPlay }: CompareSceneProps) => (
  <div
    className={clsx(styles.claimScene, isMini && styles["claimScene--mini"])}
  >
    <div className="claimScene-view">
      {/* 看板：裝飾 & 今天領到的金額，入帳前後各一份 */}
      {!isMini && (
        <div className="claimScene-board">
          <span className="claimScene-figure" />
          <span className="claimScene-amount">
            <span className="claimScene-amountText claimScene-amountText--before">
              ₱0.00
            </span>
            <span className="claimScene-amountText claimScene-amountText--after">
              ₱18.00
            </span>
          </span>
        </div>
      )}
      {/* 任務卡 */}
      <div className="claimScene-card">
        <TaskCard>
          {onPlay ? (
            <MotionButton className="taskCard-btn" onClick={onPlay} />
          ) : (
            <span className="taskCard-btn" />
          )}
        </TaskCard>
      </div>
      {/* 沒領到的提示 */}
      {!isMini && (
        <span className="claimScene-toast">Claim failed, please try again</span>
      )}
    </div>
  </div>
))

export default ClaimScene
