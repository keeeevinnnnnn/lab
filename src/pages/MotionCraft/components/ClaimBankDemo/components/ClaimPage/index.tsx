import { type ClaimPageCard, getClaimPageRoll } from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { memo } from "react"

/** 會跑的金額：每一格疊成一長條，框裡一次露一格 */
const Strip = memo(({ from, to }: { from: number; to: number }) => (
  <span className="claimPage-stripFrame">
    <span className="claimPage-strip">
      {getClaimPageRoll(from, to).map((text, index) => (
        <span key={index} className="claimPage-stripRow">
          {text}
        </span>
      ))}
    </span>
  </span>
))

/** 任務卡：等級 & 進度 → 進度條 → 獎金 & 按鈕 */
const Card = memo(({ level, reward, target, isClaimable }: ClaimPageCard) => (
  <div className="claimPage-card">
    <span className="claimPage-level">Lv.{level}</span>
    <span className="claimPage-progress">
      ₱{formatThousand(isClaimable ? target : target * 0.4, 0)}/
      {formatThousand(target, 0)}
    </span>
    <span
      className={clsx("claimPage-bar", isClaimable && "claimPage-bar--full")}
    />
    <i className="claimPage-rewardCoins" />
    <span className="claimPage-reward">₱{formatThousand(reward, 0)}</span>
    <span className="claimPage-cardBtn">
      {isClaimable ? (
        <>
          <span className="claimPage-btn claimPage-btn--claim">Claim</span>
          <span className="claimPage-btn claimPage-done">Claimed</span>
        </>
      ) : (
        <span className="claimPage-btn">Bet</span>
      )}
    </span>
  </div>
))

type ClaimPageProps = {
  /** 露出來的任務卡，由上到下 */
  cards: ClaimPageCard[]
  /** 一共能領多少 */
  amount: number
  /** 可以按領取全部 */
  isIdle: boolean
  /** 全部領完了 */
  isClaimed: boolean
  /** 按領取全部 */
  onClaim: () => void
}

/** 窗後面的活動頁：看板 → 任務卡 */
const ClaimPage = memo(
  ({ cards, amount, isIdle, isClaimed, onClaim }: ClaimPageProps) => (
    <div
      className={clsx(
        styles.claimPage,
        isClaimed && styles["claimPage--claimed"],
      )}
    >
      {/* 看板：寶箱 → 標題牌 → 待領金額 → 領取全部 → 今日已領 */}
      <section className="claimPage-board">
        <i className="claimPage-chest" />
        <span className="claimPage-plate">
          <svg viewBox="0 0 238 36">
            <path id="claimPagePlate" d="M33 27.6Q117 18 204 28.6" />
            <text>
              <textPath href="#claimPagePlate" startOffset="50%">
                Unclaimed Mission Rewards
              </textPath>
            </text>
          </svg>
        </span>
        <span className="claimPage-pill">
          <span className="claimPage-unclaimed">
            <i className="claimPage-coin" />
            <Strip from={amount} to={0} />
          </span>
        </span>
        <span className="claimPage-button">
          <MotionButton
            className="claimPage-btn claimPage-btn--all"
            disabled={!isIdle}
            onClick={onClaim}
          >
            Claim All
          </MotionButton>
          <span className="claimPage-btn claimPage-done">Claimed</span>
        </span>
        <span className="claimPage-todayRow">
          <i className="claimPage-pile" />
          Cash Bonus Claimed Today
          <span className="claimPage-today">
            <i className="claimPage-glow" />
            <Strip from={0} to={amount} />
          </span>
        </span>
      </section>
      {/* 任務卡 */}
      <div className="claimPage-cards">
        {cards.map((card) => (
          <Card key={card.level} {...card} />
        ))}
      </div>
    </div>
  ),
)

export default ClaimPage
