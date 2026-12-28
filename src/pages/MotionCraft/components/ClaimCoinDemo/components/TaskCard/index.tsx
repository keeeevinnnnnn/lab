import { CLAIM_COIN_RIMS, type ClaimCoinPhase } from "../../constants"
import styles from "./index.module.scss"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { type CSSProperties, forwardRef, memo, type ReactNode } from "react"

type TaskCardProps = {
  /** 任務卡的階段 */
  phase?: ClaimCoinPhase
  /** 這一關可以領多少 */
  amount?: number
  /** 領取鈕，class 用 taskCard-btn */
  children: ReactNode
}

/** 一張按鈕圖：切成左右兩半、各自裝在自己的框裡 & 整張 */
const Halves = memo(() => (
  <>
    <span className="taskCard-half taskCard-half--left">
      <i />
    </span>
    <span className="taskCard-half taskCard-half--right">
      <i />
    </span>
    <i className="taskCard-whole" />
  </>
))

/** 任務卡：等級 & 進度 → 進度條 → 獎勵 & 領取鈕 → 已領的遮罩 */
const TaskCard = forwardRef<HTMLDivElement, TaskCardProps>(
  ({ phase = "idle", amount = 18, children }, ref) => (
    <div
      ref={ref}
      className={clsx(styles.taskCard, styles[`taskCard--${phase}`])}
      data-morph="card"
    >
      <div className="taskCard-header">
        <span className="taskCard-level" />
        <span className="taskCard-progress">100/100</span>
      </div>
      <div className="taskCard-bar" />
      <div className="taskCard-footer">
        <span className="taskCard-reward">
          <span className="taskCard-amount">₱{formatThousand(amount, 0)}</span>
        </span>
        <span className="taskCard-slot">
          {children}
          <i className="taskCard-shadow" />
          {/* 已領的按鈕 */}
          <span className="taskCard-opened">
            <Halves />
          </span>
          {/* 變形中的按鈕：厚度 & 側邊 → 兩面的按鈕 → 兩面的金幣 */}
          <span className="taskCard-morph">
            <span className="taskCard-lift">
              <span className="taskCard-spin">
                {CLAIM_COIN_RIMS.map((z) => (
                  <i
                    key={z}
                    className="taskCard-rim"
                    style={{ "--z": z } as CSSProperties}
                  />
                ))}
                <i className="taskCard-edge" />
                <span className="taskCard-ball taskCard-ball--front">
                  <Halves />
                </span>
                <span className="taskCard-ball taskCard-ball--back">
                  <Halves />
                </span>
                <i className="taskCard-face taskCard-face--front" />
                <i className="taskCard-face taskCard-face--back" />
              </span>
            </span>
          </span>
        </span>
      </div>
      <i className="taskCard-shade" />
    </div>
  ),
)

export default TaskCard
