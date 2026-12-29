import PickPhone from "../../../PickCardDemo/components/PickPhone"
import PickTable from "../../../PickCardDemo/components/PickTable"
import { PICK_FACE_ROUNDS } from "../../../PickCardDemo/constants"
import type { SumAmount } from "../../constants"
import SumMarks from "../SumMarks"
import { forwardRef, memo } from "react"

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
