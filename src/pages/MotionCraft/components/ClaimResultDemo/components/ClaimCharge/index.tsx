import { RESULT_DOT_COUNT, RESULT_SHARDS } from "../../constants"
import styles from "./index.module.scss"
import { range } from "lodash"
import { memo } from "react"

/** 等結果的領取鈕：影子 → 左右兩半與字 → 三個點 → 收成的圓 → 小金幣 → 炸彈與火花 */
const ClaimCharge = memo(() => (
  <div className={styles.claimCharge}>
    {/* 影子 */}
    <i className="claimCharge-shade" />
    {/* 左半 & 右半 & 字 */}
    <span className="claimCharge-chip">
      <span className="claimCharge-half claimCharge-half--left">
        <i />
      </span>
      <span className="claimCharge-half claimCharge-half--right">
        <i />
      </span>
      <span className="claimCharge-text">Claim</span>
    </span>
    {/* 小鈕裡的三個點 */}
    <span className="claimCharge-dots">
      {range(RESULT_DOT_COUNT).map((index) => (
        <i key={index} />
      ))}
    </span>
    {/* 收成的圓 */}
    <i className="claimCharge-ball" />
    {/* 小金幣 */}
    <span className="claimCharge-shards">
      {range(RESULT_SHARDS.length).map((index) => (
        <i key={index} className="claimCharge-shard" />
      ))}
    </span>
    {/* 炸彈 & 火花 */}
    <span className="claimCharge-bomb">
      <i className="claimCharge-spark" />
    </span>
  </div>
))

export default ClaimCharge
