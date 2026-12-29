import {
  RESULT_NEXT_BET,
  RESULT_NEXT_MISSION,
  type ResultMission,
} from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { type CSSProperties, memo } from "react"

type CardProps = {
  mission: ResultMission
  /** 已經投注多少 */
  bet: number
  /** 可以領的那一張 */
  isMain?: boolean
  /** 按領取，不給就只是一張圖 */
  onClaim?: () => void
}

/** 任務卡：等級牌 → 進度條 → 投注進度 → 獎金 & 按鈕 */
const Card = memo(({ mission, bet, isMain, onClaim }: CardProps) => {
  /** 按鈕的 class */
  const btnClass = clsx("missionPage-btn", isMain && "missionPage-btn--claim")

  return (
    <div
      className={clsx(
        "missionPage-card",
        isMain ? "missionPage-card--main" : "missionPage-card--next",
      )}
    >
      <span className="missionPage-level">Lv.{mission.level}</span>
      <span
        className="missionPage-bar"
        style={{ "--done": bet / mission.target } as CSSProperties}
      />
      <span className="missionPage-progress">
        Bet:₱{formatThousand(bet, 0)}/{formatThousand(mission.target, 0)}
      </span>
      <span className="missionPage-footer">
        <span className="missionPage-reward">
          <i className="missionPage-coin" />
          <span className="missionPage-amount">
            ₱{formatThousand(mission.reward, 0)} Bonus
          </span>
        </span>
        <span className="missionPage-btnWrap">
          {onClaim ? (
            <MotionButton className={btnClass} onClick={onClaim}>
              Claim
            </MotionButton>
          ) : (
            <span className={btnClass}>{isMain ? "Claim" : "Bet"}</span>
          )}
        </span>
      </span>
    </div>
  )
})

type MissionPageProps = {
  /** 可以領的那一張 */
  mission: ResultMission
  /** 按領取 */
  onClaim?: () => void
}

/** 窗後面的獎勵中心：頂列 → 大精選與任務卡 → 小精選 → 分類 → 活動 */
const MissionPage = memo(({ mission, onClaim }: MissionPageProps) => (
  <div className={styles.missionPage}>
    {/* 頂列 */}
    <div className="missionPage-header">
      <i className="missionPage-avatar" />
      <span className="missionPage-balance">₱1,280.00</span>
      <span className="missionPage-deposit">Deposit</span>
    </div>
    {/* 大精選：主圖 → 任務卡 */}
    <div className="missionPage-featured">
      <div className="missionPage-cards">
        <Card mission={mission} bet={mission.target} isMain onClaim={onClaim} />
        <Card mission={RESULT_NEXT_MISSION} bet={RESULT_NEXT_BET} />
      </div>
    </div>
    {/* 小精選 */}
    <div className="missionPage-tiles">
      <i className="missionPage-tile" />
      <i className="missionPage-tile" />
      <i className="missionPage-tile" />
      <i className="missionPage-tile" />
    </div>
    {/* 分類 */}
    <div className="missionPage-tabs">
      <span className="missionPage-tab missionPage-tab--active">All</span>
      <span className="missionPage-tab">Daily</span>
      <span className="missionPage-tab">Weekly</span>
      <span className="missionPage-tab">New</span>
    </div>
    {/* 活動 */}
    <i className="missionPage-event" />
  </div>
))

export default MissionPage
