import { CLAIM_COIN_RESET_TEXT } from "../../constants"
import { getFlightRoll } from "../../landing"
import styles from "./index.module.scss"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { memo } from "react"

type MissionBoardProps = {
  /** 今天領到的金額，從多少到多少 */
  from: number
  to: number
  /** 還能領的金額，領之前 & 領之後 */
  unclaimed: [before: number, after: number]
  /** 領過了，還能領的金額看領到後的那一個 */
  isClaimed?: boolean
}

/** 看板：寶箱 → 標題牌 → 待領金額 → 一鍵領取 → 重置倒數 → 今日已領 */
const MissionBoard = memo(
  ({ from, to, unclaimed, isClaimed = false }: MissionBoardProps) => (
    <div className={styles.missionBoard}>
      <div className="rewardBoard-body">
        <span className="missionBoard-chest" />
        <span className="missionBoard-plate">
          <svg viewBox="0 0 238 36">
            <path id="missionBoardPlate" d="M33 27.6Q117 18 204 28.6" />
            <text>
              <textPath href="#missionBoardPlate" startOffset="50%">
                Unclaimed Mission Rewards
              </textPath>
            </text>
          </svg>
        </span>
        {/* 待領金額 */}
        <span className="missionBoard-pill">
          <i className="missionBoard-coin" />
          <span className="missionBoard-money">
            {unclaimed.map((amount, index) => (
              <span
                key={index}
                className={clsx(
                  "missionBoard-unclaimed",
                  index
                    ? "missionBoard-unclaimed--after"
                    : "missionBoard-unclaimed--before",
                  isClaimed === !!index && "missionBoard-unclaimed--on",
                )}
              >
                ₱{formatThousand(amount)}
              </span>
            ))}
          </span>
        </span>
        <span className="missionBoard-claimAll">Claim All</span>
        <span className="missionBoard-reset">
          <i className="missionBoard-clock" />
          Daily Missions reset in: <b>{CLAIM_COIN_RESET_TEXT}</b>
        </span>
        {/* 今日已領：金幣堆 → 碰到的地方 → 金額 */}
        <span className="missionBoard-today">
          <span className="rewardBoard-figure" />
          Cash Bonus Claimed Today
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
        </span>
      </div>
    </div>
  ),
)

export default MissionBoard
