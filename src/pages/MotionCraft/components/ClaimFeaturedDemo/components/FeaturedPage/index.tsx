import type { FeaturedCard, getFeaturedCards } from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { type CSSProperties, memo } from "react"

/** 任務卡：等級牌 → 進度條 → 投注進度 → 獎金 & 按鈕 */
const MissionCard = memo(({ card }: { card: FeaturedCard }) => {
  /** 按鈕上的字 */
  const btnText = card.isDone ? "Claimed" : "Bet"

  return (
    <div
      className={clsx(
        "featuredPage-card featuredPage-card--mission",
        card.isDone && "featuredPage-card--done",
      )}
    >
      <span className="featuredPage-level">Lv.{card.level}</span>
      <span
        className="featuredPage-bar"
        style={{ "--done": card.bet / card.target } as CSSProperties}
      />
      <span className="featuredPage-progress">
        Bet:₱{formatThousand(card.bet, 0)}/{formatThousand(card.target, 0)}
      </span>
      <span className="featuredPage-footer">
        <i className="featuredPage-coin" />
        <span className="featuredPage-reward">
          ₱{formatThousand(card.reward, 0)} Bonus
        </span>
        <span
          className={clsx(
            "featuredPage-btn",
            !card.isClaimable && "featuredPage-btn--gray",
          )}
        >
          {card.isClaimable ? "Claim" : btnText}
        </span>
      </span>
    </div>
  )
})

type FeaturedPageProps = {
  /** 一共可以領多少 */
  amount: number
  /** 領之前、領完之後露出來的任務卡 */
  cards: ReturnType<typeof getFeaturedCards>
  /** 領取鈕的光暈，等使用者按才亮 */
  isGlowing?: boolean
  /** 按領取全部，不給就只是一張圖 */
  onClaim?: () => void
}

/** 窗後面的獎勵中心：頂列 → 大精選（一鍵領取卡 & 任務卡）→ 小精選 → 分類 → 活動 */
const FeaturedPage = memo(
  ({ amount, cards, isGlowing, onClaim }: FeaturedPageProps) => (
    <div className={styles.featuredPage}>
      {/* 頂列 */}
      <div className="featuredPage-header">
        <i className="featuredPage-avatar" />
        <span className="featuredPage-balance">₱1,280.00</span>
        <span className="featuredPage-deposit">Deposit</span>
      </div>
      {/* 大精選 */}
      <div className="featuredPage-main">
        {/* 領之前：一鍵領取卡 → 第一張可以領的任務卡 */}
        <div className="featuredPage-row featuredPage-row--before">
          <div className="featuredPage-card featuredPage-card--all">
            {/* 可以領的總額 */}
            <span className="featuredPage-total">
              <i className="featuredPage-totalCoin" />
              <span className="featuredPage-totalText">
                ₱{formatThousand(amount, 0)}
              </span>
            </span>
            {/* 領取鈕 */}
            <span className="featuredPage-btnWrap">
              {onClaim ? (
                <MotionButton
                  className={clsx(
                    "featuredPage-btn",
                    isGlowing && "featuredPage-btn--glow",
                  )}
                  onClick={onClaim}
                >
                  Claim All
                </MotionButton>
              ) : (
                <span className="featuredPage-btn">Claim All</span>
              )}
            </span>
            {/* 每日任務重置倒數 */}
            <span className="featuredPage-countdown">
              <i className="featuredPage-clock" />
              Daily Missions reset in:
              <span className="featuredPage-time">08:24:13</span>
            </span>
          </div>
          <MissionCard card={cards.before} />
        </div>
        {/* 領完之後：補上來的任務卡 */}
        <div className="featuredPage-row featuredPage-row--after">
          {cards.after.map((card) => (
            <MissionCard key={card.level} card={card} />
          ))}
        </div>
      </div>
      {/* 小精選 */}
      <div className="featuredPage-tiles">
        <i className="featuredPage-tile" />
        <i className="featuredPage-tile" />
        <i className="featuredPage-tile" />
        <i className="featuredPage-tile" />
      </div>
      {/* 分類 */}
      <div className="featuredPage-tabs">
        <span className="featuredPage-tab featuredPage-tab--active">All</span>
        <span className="featuredPage-tab">Daily</span>
        <span className="featuredPage-tab">Weekly</span>
        <span className="featuredPage-tab">New</span>
      </div>
      {/* 活動 */}
      <i className="featuredPage-event" />
    </div>
  ),
)

export default FeaturedPage
