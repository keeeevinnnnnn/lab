import { SCENE_BTN_HOVER, SCENE_BTN_TAP } from "../../animations"
import {
  SCENE_BTN_TEXT,
  type SCENE_MISSIONS,
  type SceneMissionStatus,
} from "../../constants"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { type CSSProperties, memo } from "react"

type MissionCardProps = {
  /** 任務 */
  mission: (typeof SCENE_MISSIONS)[number]
  /** 現在的狀態 */
  status: SceneMissionStatus
  /** 按領取：領哪一級、從哪一顆按鈕領的；不給就只是一張圖 */
  onClaim?: (levels: number[], button: HTMLElement) => void
}

/** 任務卡：等級 & 進度 → 進度條 → 獎金 & 按鈕 */
const MissionCard = memo(({ mission, status, onClaim }: MissionCardProps) => {
  const { value, isTopUp, current, target, reward } = mission
  /** 按鈕現在的樣子 */
  const btnClass = `scenePhone-btn scenePhone-btn--${status}`

  return (
    <div
      className={clsx(
        "scenePhone-card",
        isTopUp && "scenePhone-card--topUp",
        status === "claimed" && "scenePhone-card--claimed",
      )}
    >
      {/* 等級 & 充值任務的牌子 → 當前與目標 */}
      <div className="scenePhone-cardHead">
        <span className={`scenePhone-level scenePhone-level--${value}`} />
        {isTopUp && <span className="scenePhone-topUpDeco" />}
        <span className="scenePhone-progress">
          {formatThousand(current, 0)}/{formatThousand(target, 0)}
        </span>
      </div>
      {/* 進度條 */}
      <span className="scenePhone-bar">
        <span
          className="scenePhone-fill"
          style={{ "--progress": current / target } as CSSProperties}
        />
      </span>
      {/* 獎金 → 按鈕 */}
      <div className="scenePhone-cardFoot">
        <span className="scenePhone-reward">
          <span className="scenePhone-rewardText">
            ₱{formatThousand(reward, 0)}
          </span>
        </span>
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
            <span className="scenePhone-read">{SCENE_BTN_TEXT[status]}</span>
          </MotionButton>
        ) : (
          <span className={btnClass} />
        )}
      </div>
    </div>
  )
})

export default MissionCard
