import CheckInStrip from "../../../CheckInStrip"
import { CHECKIN_RECIPES } from "../../../CheckInStrip/animations"
import { BOARD_CHECKIN_START, BOARD_ENTER } from "./animations"
import styles from "./index.module.scss"
import clsx from "clsx"
import { motion, useTransform, type MotionValue } from "framer-motion"
import { memo, type RefObject } from "react"

type RewardBoardProps = {
  /** 今日已領彩金 */
  cashValue: MotionValue<number>
  /** PAROL 總量 */
  parolValue: MotionValue<number>
  /** 兩個數字欄，入帳飛行的終點 & punch 對象 */
  cashRef: RefObject<HTMLSpanElement>
  parolRef: RefObject<HTMLSpanElement>
}

/** 看板：整張底圖上絕對定位今日已領彩金、PAROL 總量與簽到進程 */
const RewardBoard = memo(
  ({ cashValue, parolValue, cashRef, parolRef }: RewardBoardProps) => {
    const cashText = useTransform(cashValue, (v) => v.toFixed(2))
    const parolText = useTransform(parolValue, (v) => `${Math.round(v)}`)

    return (
      <motion.section className={styles.rewardBoard} {...BOARD_ENTER}>
        {/* 底圖左側吉祥物佔位 */}
        <span className="rewardBoard-mascot">⛄</span>
        {/* 標題 */}
        <h3 className="rewardBoard-title">X&apos;mas Reward Board</h3>
        {/* 今日已領彩金 */}
        <div className={clsx("rewardBoard-field", "rewardBoard-field--cash")}>
          <span className="rewardBoard-label">Cash Bonus Claimed Today</span>
          <motion.span ref={cashRef} className="rewardBoard-value">
            🪙 <motion.span>{cashText}</motion.span>
          </motion.span>
        </div>
        {/* PAROL 總量 */}
        <div className={clsx("rewardBoard-field", "rewardBoard-field--parol")}>
          <span className="rewardBoard-label">My Parols</span>
          <motion.span ref={parolRef} className="rewardBoard-value">
            🏮 <motion.span>{parolText}</motion.span>
          </motion.span>
        </div>
        {/* 簽到進程 */}
        <CheckInStrip
          className="rewardBoard-checkIn"
          recipe={CHECKIN_RECIPES.light}
          startDelay={BOARD_CHECKIN_START}
        />
      </motion.section>
    )
  },
)

export default RewardBoard
