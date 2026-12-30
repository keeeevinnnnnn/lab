import { RESULT_DOT_COUNT } from "../../../ClaimResultDemo/constants"
import { FEATURED_POP_COUNT } from "../../constants"
import styles from "./index.module.scss"
import { range } from "lodash"
import { memo } from "react"

type FeaturedChargeProps = {
  /** 領到的第一關是第幾關 */
  level: number
}

/** 疊在領取鈕上的那一層：寶箱的金幣 → 影子 → 左右兩半與字 → 三個點 → 等級牌 → 收成的圓 → 掉進小豬的金幣 */
const FeaturedCharge = memo(({ level }: FeaturedChargeProps) => (
  <div className={styles.featuredCharge}>
    {/* 寶箱冒出來的金幣 */}
    <span className="featuredCharge-pops">
      {range(FEATURED_POP_COUNT).map((index) => (
        <i key={index} className="featuredCharge-pop" />
      ))}
    </span>
    {/* 影子 */}
    <i className="featuredCharge-shade" />
    {/* 左半 & 右半 & 字 */}
    <span className="featuredCharge-chip">
      <span className="featuredCharge-half featuredCharge-half--left">
        <i />
      </span>
      <span className="featuredCharge-half featuredCharge-half--right">
        <i />
      </span>
      <span className="featuredCharge-text">Claim All</span>
    </span>
    {/* 小鈕裡的三個點 */}
    <span className="featuredCharge-dots">
      {range(RESULT_DOT_COUNT).map((index) => (
        <i key={index} />
      ))}
    </span>
    {/* 小鈕翻成的等級牌 */}
    <span className="featuredCharge-level" aria-hidden>
      Lv.{level}
    </span>
    {/* 收成的圓 */}
    <i className="featuredCharge-ball" />
    {/* 掉進小豬的金幣：按鈕變的 & 寶箱跳出來的 */}
    <i className="featuredCharge-coin" />
    <i className="featuredCharge-coin featuredCharge-coin--chest" />
  </div>
))

export default FeaturedCharge
