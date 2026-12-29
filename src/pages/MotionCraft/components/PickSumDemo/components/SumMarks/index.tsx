import {
  SUM_BOOST,
  SUM_BURST_COUNT,
  SUM_SHOT_COUNT,
  SUM_SPARK_COUNT,
  type SumAmount,
} from "../../constants"
import styles from "./index.module.scss"
import { range } from "lodash"
import { memo } from "react"

type SumMarksProps = {
  amount: SumAmount
}

/** 疊在選牌窗上的東西：壓暗 → 飛的獎金 & 加碼 → 射出去的星星 → 總額 → 噴開的星星 */
const SumMarks = memo(({ amount }: SumMarksProps) => (
  <div className={styles.sumMarks}>
    {/* 壓暗整個窗 */}
    <i className="sumMarks-dark" />
    {/* 飛的獎金 & 加碼 */}
    <span className="sumMarks-fly sumMarks-fly--bonus">
      {amount.figures.bonus}
    </span>
    <span className="sumMarks-fly sumMarks-fly--boost">{SUM_BOOST}</span>
    {/* 射向總額的星星 */}
    {range(SUM_SHOT_COUNT).map((index) => (
      <i key={index} className={`pickTable-spark sumMarks-shot--${index}`} />
    ))}
    {/* 總額 */}
    <span className="sumMarks-fly sumMarks-fly--total">
      <span className="sumMarks-strip">
        {amount.totalSteps.map((text, index) => (
          <span key={index} className="sumMarks-step">
            {text}
          </span>
        ))}
      </span>
    </span>
    {/* 噴開的星星 & 圈 */}
    {range(SUM_BURST_COUNT).map((burst) => (
      <span key={burst} className={`sumMarks-burst--${burst}`}>
        <i className="pickTable-ring" />
        {range(SUM_SPARK_COUNT).map((index) => (
          <i
            key={index}
            className={`pickTable-spark sumMarks-spark--${index}`}
          />
        ))}
      </span>
    ))}
  </div>
))

export default SumMarks
