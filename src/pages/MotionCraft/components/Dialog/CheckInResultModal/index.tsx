import type { CheckInPrize } from "../../../constants"
import {
  RESULT_AMOUNT_ENTER,
  RESULT_CLAIM_ENTER,
  RESULT_PRIZE_ENTER,
  RESULT_SUBTITLE_ENTER,
  RESULT_TITLE_ENTER,
} from "./animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import useTopOffset from "@/hooks/useTopOffset"
import { defineModal } from "@/model/ui/useModal"
import { useMemoizedFn } from "ahooks"
import { motion } from "framer-motion"

/** PC 給 iframe 算居中 */
const PC_MODAL_HEIGHT = 320

type CheckInResultModalProps = {
  /** 今天是第幾天 */
  day: number
  /** 抽到的獎 */
  prize: CheckInPrize
  /** Claim 關窗前回調 */
  onClaim: (prize: CheckInPrize) => void
}

/** 簽到抽獎結果彈窗（Congratulations）：第幾天獎勵 → 獎品 → Claim 關窗 */
const CheckInResultModal = defineModal<CheckInResultModalProps>(
  ({ Dialog, onModalClose, day, prize, onClaim }) => {
    /** PC iframe 居中 */
    const marginTop = useTopOffset(PC_MODAL_HEIGHT)

    /** 點 Claim → 帶獎回去 → 關窗 */
    const handleClaim = useMemoizedFn(() => {
      onClaim(prize)
      onModalClose()
    })

    return (
      <Dialog className={styles.checkInResultModal} style={{ marginTop }}>
        {/* 標題 */}
        <motion.div
          {...RESULT_TITLE_ENTER}
          className="checkInResultModal-title"
        >
          Congratulations!
        </motion.div>
        {/* 第幾天簽到獎勵 */}
        <motion.div
          {...RESULT_SUBTITLE_ENTER}
          className="checkInResultModal-subtitle"
        >
          Day {day} Check-in Reward
        </motion.div>
        {/* 獎品 */}
        <motion.div
          {...RESULT_PRIZE_ENTER}
          className="checkInResultModal-prize"
        >
          {/* Check-in 角標 */}
          <span className="checkInResultModal-ribbon">Check-in</span>
          {/* 獎品圖 */}
          <span className="checkInResultModal-prizeIcon">{prize.icon}</span>
        </motion.div>
        {/* 獎勵值 */}
        <motion.div
          {...RESULT_AMOUNT_ENTER}
          className="checkInResultModal-amount"
        >
          {prize.label}
        </motion.div>
        {/* Claim */}
        <motion.div {...RESULT_CLAIM_ENTER}>
          <MotionButton
            className="checkInResultModal-claim"
            onClick={handleClaim}
          >
            Claim
          </MotionButton>
        </motion.div>
      </Dialog>
    )
  },
)

export default CheckInResultModal
