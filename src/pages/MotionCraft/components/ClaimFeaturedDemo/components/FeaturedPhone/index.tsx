import ClaimAllWindow from "../../../ClaimBankDemo/components/ClaimAllWindow"
import type { ClaimReward } from "../../../ClaimBankDemo/components/ClaimAllWindow/constants"
import { type FeaturedPhase, getFeaturedCards } from "../../constants"
import FeaturedCharge from "../FeaturedCharge"
import FeaturedPage from "../FeaturedPage"
import styles from "./index.module.scss"
import clsx from "clsx"
import { noop, sumBy } from "lodash"
import { forwardRef, memo, useMemo } from "react"

type FeaturedPhoneProps = {
  /** 領到哪幾關、各領多少 */
  rewards: ClaimReward[]
  /** 第一關那一枚由外面的金幣掉進小豬，窗自己的不畫 */
  isCarried?: boolean
  /** 走到哪一步 */
  phase?: FeaturedPhase
  /** 窗打開了沒 */
  isOpen?: boolean
  /** 沒領到 */
  isFailed?: boolean
  /** 對照頁：窗跟著時間列走，不自己播 */
  isCompare?: boolean
  /** 對照頁的小格：整支手機縮小 */
  isMini?: boolean
  /** 播放速度 */
  rate?: number
  /** 按領取全部 */
  onClaim?: () => void
  /** 窗開始離開 */
  onLeave?: () => void
  /** 窗整個離開畫面 */
  onClosed?: () => void
}

/** 手機畫面：獎勵中心 → 壓暗 → 變形中的領取鈕 → 一鍵領取的窗 → 沒領到的提示 */
const FeaturedPhone = memo(
  forwardRef<HTMLDivElement, FeaturedPhoneProps>((props, ref) => {
    const { rewards, phase = "idle", isOpen = false, rate } = props
    const { isCarried, isFailed, isCompare, isMini } = props
    const { onClaim, onLeave = noop, onClosed = noop } = props
    /** 領之前、領完之後露出來的任務卡 */
    const cards = useMemo(
      () => getFeaturedCards(rewards.map(({ level }) => level)),
      [rewards],
    )

    return (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.featuredPhone,
          isCarried && styles["featuredPhone--carried"],
          ["waiting", "open"].includes(phase) && styles["featuredPhone--busy"],
          phase === "claimed" && styles["featuredPhone--claimed"],
          isFailed && styles["featuredPhone--failed"],
          isCompare && styles["featuredPhone--compare"],
          isMini && styles["featuredPhone--mini"],
        )}
      >
        <div className="featuredPhone-view">
          <FeaturedPage
            amount={sumBy(rewards, "amount")}
            cards={cards}
            isGlowing={!isCompare && phase === "idle"}
            onClaim={onClaim}
          />
          {/* 壓暗 */}
          <i className="featuredPhone-mask" />
          {/* 變形中的領取鈕，在窗的小豬後面 */}
          <FeaturedCharge level={rewards[0].level} />
          {/* 一鍵領取的窗 */}
          <div className="featuredPhone-dialog">
            <ClaimAllWindow
              rewards={rewards}
              isOpen={isOpen}
              rate={rate}
              onLeave={onLeave}
              onClosed={onClosed}
            />
          </div>
          {/* 沒領到的提示 */}
          <span role="status" className="featuredPhone-toast">
            Claim failed, please try again
          </span>
        </div>
      </div>
    )
  }),
)

export default FeaturedPhone
