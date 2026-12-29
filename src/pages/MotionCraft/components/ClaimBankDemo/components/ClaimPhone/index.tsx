import type { ClaimBankPhase, ClaimPageCard } from "../../constants"
import ClaimAllWindow from "../ClaimAllWindow"
import type { ClaimReward } from "../ClaimAllWindow/constants"
import ClaimPage from "../ClaimPage"
import styles from "./index.module.scss"
import clsx from "clsx"
import { sumBy } from "lodash"
import { type CSSProperties, forwardRef, memo } from "react"

type ClaimPhoneProps = {
  /** 露出來的任務卡，由上到下 */
  cards: ClaimPageCard[]
  /** 領到哪幾關、各領多少 */
  rewards: ClaimReward[]
  /** 走到哪一步 */
  phase: ClaimBankPhase
  /** 窗打開了沒 */
  isOpen: boolean
  /** 沒領到 */
  isFailed: boolean
  /** 播放速度 */
  rate: number
  /** 按領取全部 */
  onClaim: () => void
  /** 窗開始離開 */
  onLeave: () => void
  /** 窗整個離開畫面 */
  onClosed: () => void
}

/** 手機畫面：活動頁 → 壓暗 → 一鍵領取的窗 → 沒領到的提示 */
const ClaimPhone = memo(
  forwardRef<HTMLDivElement, ClaimPhoneProps>(
    (
      {
        cards,
        rewards,
        phase,
        isOpen,
        isFailed,
        rate,
        onClaim,
        onLeave,
        onClosed,
      },
      ref,
    ) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.claimPhone,
          phase === "open" && styles["claimPhone--dark"],
          isFailed && styles["claimPhone--failed"],
        )}
        style={{ "--rate": rate } as CSSProperties}
      >
        {/* 活動頁 */}
        <ClaimPage
          cards={cards}
          amount={sumBy(rewards, "amount")}
          isIdle={phase === "idle"}
          isClaimed={phase === "claimed"}
          onClaim={onClaim}
        />
        {/* 壓暗 */}
        <i className="claimPhone-mask" />
        {/* 一鍵領取的窗 */}
        <div className="claimPhone-dialog">
          <ClaimAllWindow
            rewards={rewards}
            isOpen={isOpen}
            rate={rate}
            onLeave={onLeave}
            onClosed={onClosed}
          />
        </div>
        {/* 沒領到的提示 */}
        <span role="status" className="claimPhone-toast">
          Claim failed, please try again later
        </span>
      </div>
    ),
  ),
)

export default ClaimPhone
