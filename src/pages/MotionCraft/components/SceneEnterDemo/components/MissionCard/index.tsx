import { SCENE_BTN_HOVER, SCENE_BTN_TAP } from "../../animations"
import {
  SCENE_BET,
  SCENE_BTN_TEXT,
  type SceneMission,
  type SceneMissionStatus,
} from "../../constants"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { type CSSProperties, memo } from "react"

type MissionCardProps = {
  /** 任務 */
  mission: SceneMission
  /** 現在的狀態 */
  status: SceneMissionStatus
  /** 按領取：領哪一級、從哪一顆按鈕領的；不給就只是一張圖 */
  onClaim?: (levels: number[], button: HTMLElement) => void
}

/** 任務卡：等級 & 加碼牌 & 進度 → 進度條 → 獎金 & 按鈕 */
const MissionCard = memo(({ mission, status, onClaim }: MissionCardProps) => {
  const { value, target, reward, hasBonus } = mission
  /** 按鈕現在的樣子 */
  const btnClass = `scenePhone-btn scenePhone-btn--${status}`

  return (
    <div
      className={clsx(
        "scenePhone-card",
        status === "claimed" && "scenePhone-card--claimed",
      )}
    >
      {/* 等級 → 加碼牌 → 進頁面前就領過的裝飾線 → 現在與目標 */}
      <span className="scenePhone-level">Lv.{value}</span>
      {hasBonus && (
        <span className="scenePhone-bonus">
          <span>Bonus</span>
          <span>+20%</span>
        </span>
      )}
      {mission.status === "claimed" && !hasBonus && (
        <span className="scenePhone-lines" />
      )}
      <span className="scenePhone-progress">
        ₱{formatThousand(SCENE_BET, 0)}/{formatThousand(target, 0)}
      </span>
      {/* 進度條：進度 & 滿了掃過的光 → 帶頭的光 */}
      <span
        className="scenePhone-bar"
        style={
          { "--progress": Math.min(1, SCENE_BET / target) } as CSSProperties
        }
      >
        <span className="scenePhone-track">
          <span className="scenePhone-fill" />
          <i className="scenePhone-barShine" />
        </span>
        <span className="scenePhone-runner">
          <i className="scenePhone-spark" />
        </span>
      </span>
      {/* 獎金 */}
      <span className="scenePhone-rewardCoins" />
      <span className="scenePhone-reward">₱{formatThousand(reward, 0)}</span>
      {/* 按鈕 */}
      <span className="scenePhone-btnSlot">
        {onClaim ? (
          <MotionButton
            className={btnClass}
            disabled={status === "claimed"}
            whileHover={SCENE_BTN_HOVER}
            whileTap={SCENE_BTN_TAP}
            onClick={(e) => {
              if (status === "claim") onClaim([value], e.currentTarget)
            }}
          >
            {SCENE_BTN_TEXT[status]}
          </MotionButton>
        ) : (
          <span className={btnClass}>{SCENE_BTN_TEXT[status]}</span>
        )}
      </span>
    </div>
  )
})

export default MissionCard
