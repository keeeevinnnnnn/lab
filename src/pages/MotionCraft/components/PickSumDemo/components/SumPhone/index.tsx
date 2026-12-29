import PickPhone from "../../../PickCardDemo/components/PickPhone"
import PickTable from "../../../PickCardDemo/components/PickTable"
import { PICK_FACE_ROUNDS } from "../../../PickCardDemo/constants"
import {
  SUM_BOOST,
  SUM_BURST_COUNT,
  SUM_SHOT_COUNT,
  SUM_SPARK_COUNT,
  type SumAmount,
} from "../../constants"
import styles from "./index.module.scss"
import clsx from "clsx"
import { range } from "lodash"
import { forwardRef, memo } from "react"

type SumMarksProps = {
  amount: SumAmount
}

/** 疊在窗上的東西：壓暗 → 飛的獎金 & 加碼 → 射出去的星星 → 總額 → 噴開的星星 */
const SumMarks = memo(({ amount }: SumMarksProps) => (
  <div className={styles.sumMarks}>
    {/* 壓暗整個窗 */}
    <i className="pickTable-dark sumMarks-dark" />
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

type SumPhoneProps = {
  /** 金額 */
  amount: SumAmount
  /** 播完了，等著按 CONFIRM */
  isDone?: boolean
  /** 對照頁：全部照時間走，不掛一直在跑的動畫 */
  isTimed?: boolean
  /** 對照頁的小格 */
  isMini?: boolean
  /** 按 CONFIRM，沒給就不能按 */
  onConfirm?: () => void
}

/** 手機畫面：兩張牌都翻開了，等著出結算金額 */
const SumPhone = memo(
  forwardRef<HTMLDivElement, SumPhoneProps>(
    ({ amount, isDone, isTimed, isMini, onConfirm }, ref) => (
      <PickPhone ref={ref} isMini={isMini} isMiniTall>
        <PickTable
          step={isDone ? "shown" : "reveal"}
          side="left"
          faces={PICK_FACE_ROUNDS[0]}
          figures={amount.figures}
          isTimed={isTimed}
          onConfirm={onConfirm}
          veil={<i className="pickTable-dark sumMarks-veil" />}
        >
          <SumMarks amount={amount} />
        </PickTable>
      </PickPhone>
    ),
  ),
)

export default SumPhone
