import { formatResultAmount, getResultAmountScale } from "../../constants"
import styles from "./index.module.scss"
import { type CSSProperties, memo } from "react"

type ResultWindowProps = {
  /** 領到多少 */
  amount: number
}

/** 結果窗：底框後面的人與景 → 底框 → 金幣 → 金額 → 星光 */
const ResultWindow = memo(({ amount }: ResultWindowProps) => (
  <div className={styles.resultWindow}>
    <div className="resultWindow-body">
      {/* 底框後面：椰子樹與夕陽 → 放射光 → 螢幕 → 三位女生 → 還在後面的金幣 */}
      <div className="resultWindow-stage">
        <i className="resultWindow-art resultWindow-scene" />
        <i className="resultWindow-art resultWindow-rays" />
        <i className="resultWindow-art resultWindow-screen" />
        <i className="resultWindow-art resultWindow-girls" />
        <i className="resultWindow-art resultWindow-popCoin" />
      </div>
      {/* 底框：左半 & 右半 */}
      <span className="resultWindow-art resultWindow-bar">
        <span className="resultWindow-half resultWindow-half--left">
          <i />
        </span>
        <span className="resultWindow-half resultWindow-half--right">
          <i />
        </span>
      </span>
      {/* 後面那一枚與兩側的小金幣 & 金幣 */}
      <i className="resultWindow-art resultWindow-coins" />
      <i className="resultWindow-art resultWindow-coin" />
      {/* 金額 */}
      <span className="resultWindow-art resultWindow-amount">
        <span
          className="resultWindow-amountText"
          style={
            { "--amount-scale": getResultAmountScale(amount) } as CSSProperties
          }
        >
          {formatResultAmount(amount)}
        </span>
      </span>
      {/* 金幣旁的星光 & 指尖的星光 */}
      <i className="resultWindow-art resultWindow-coinStars" />
      <i className="resultWindow-art resultWindow-handStars" />
    </div>
  </div>
))

export default ResultWindow
