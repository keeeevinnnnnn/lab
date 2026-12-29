import {
  CLAIM_COIN_BET,
  CLAIM_COIN_RIMS,
  type ClaimCoinMission,
  type ClaimCoinPhase,
} from "../../constants"
import styles from "./index.module.scss"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { type CSSProperties, memo, type ReactNode } from "react"

type MissionCardProps = {
  /** 任務 */
  mission: ClaimCoinMission
  /** 任務卡的階段 */
  phase: ClaimCoinPhase
  /** 領取鈕，class 用 taskCard-btn */
  children: ReactNode
}

/** 一顆按鈕：切成左右兩半、各自裝在自己的框裡 & 整張 & 收合後的圓 */
const Halves = memo(({ text }: { text: string }) => (
  <>
    <span className="taskCard-half taskCard-half--left">
      <i>{text}</i>
    </span>
    <span className="taskCard-half taskCard-half--right">
      <i>{text}</i>
    </span>
    <i className="taskCard-whole">{text}</i>
    <i className="taskCard-round" />
  </>
))

/** 任務卡：等級 & 加碼牌 & 進度 → 進度條 → 獎金 & 領取鈕 → 已領的遮罩；會動的 class 跟 TaskCard 同名 */
const MissionCard = memo(({ mission, phase, children }: MissionCardProps) => {
  const { level, target, reward, hasBonus } = mission

  return (
    <div className={clsx(styles.missionCard, styles[`missionCard--${phase}`])}>
      <span className="missionCard-level">Lv.{level}</span>
      {hasBonus && <span className="missionCard-bonus">Bonus +20%</span>}
      <span className="missionCard-progress">
        ₱{formatThousand(CLAIM_COIN_BET, 0)}/{formatThousand(target, 0)}
      </span>
      <span className="missionCard-bar" />
      {/* 獎金 */}
      <span className="missionCard-coins" />
      <span className="missionCard-reward">₱{formatThousand(reward, 0)}</span>
      {/* 領取鈕 */}
      <span className="missionCard-slot">
        {children}
        <i className="taskCard-shadow" />
        {/* 已領的按鈕 */}
        <span className="taskCard-opened">
          <Halves text="Claimed" />
        </span>
        {/* 變形中的按鈕：厚度 & 側邊 → 兩面的按鈕 → 兩面的金幣 */}
        <span className="taskCard-morph">
          <span className="taskCard-lift">
            <span className="taskCard-spin">
              {CLAIM_COIN_RIMS.map((z) => (
                <i
                  key={z}
                  className="taskCard-rim"
                  style={{ "--z": `${z}px` } as CSSProperties}
                />
              ))}
              <i className="taskCard-edge" />
              <span className="taskCard-ball taskCard-ball--front">
                <Halves text="Claim" />
              </span>
              <span className="taskCard-ball taskCard-ball--back">
                <Halves text="Claim" />
              </span>
              <i className="taskCard-face taskCard-face--front" />
              <i className="taskCard-face taskCard-face--back" />
            </span>
          </span>
        </span>
      </span>
      <i className="taskCard-shade" />
    </div>
  )
})

export default MissionCard
