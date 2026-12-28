import { getFlightRoll } from "../../landing"
import styles from "./index.module.scss"
import { memo } from "react"

type RewardBoardProps = {
  /** 今天領到的金額，從多少到多少 */
  from: number
  to: number
}

/** 看板：角色 → 碰到的地方 → 今天領到的金額 */
const RewardBoard = memo(({ from, to }: RewardBoardProps) => (
  <div className={styles.rewardBoard}>
    <div className="rewardBoard-body">
      <span className="rewardBoard-figure" />
      <i className="rewardBoard-light rewardBoard-light--pile" />
      <i className="rewardBoard-light rewardBoard-light--amount" />
      <span className="rewardBoard-amount">
        <span className="rewardBoard-strip">
          {getFlightRoll(from, to).map((text, index) => (
            <span key={index} className="rewardBoard-row">
              {text}
            </span>
          ))}
        </span>
      </span>
    </div>
  </div>
))

export default RewardBoard
