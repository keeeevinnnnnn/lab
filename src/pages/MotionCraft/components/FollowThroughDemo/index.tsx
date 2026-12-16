import { FOLLOW_BADGE_LAG, FOLLOW_CARD_ENTER } from "../../animations"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { motion } from "framer-motion"
import { memo, useState } from "react"

type RewardCardProps = {
  /** 重播輪次，變了就重掛載 */
  round: number
}

/** 獎勵卡：標題 & 金額 → 角標 */
const RewardCard = memo(({ round }: RewardCardProps) => (
  <motion.div key={round} className="followDemo-card" {...FOLLOW_CARD_ENTER}>
    {/* 標題 & 金額 */}
    <span className="followDemo-title">Weekly Reward</span>
    <span className="followDemo-amount">₱1,200</span>
    {/* 角標 */}
    <motion.span className="followDemo-badge" {...FOLLOW_BADGE_LAG}>
      NEW
    </motion.span>
  </motion.div>
))

/** 跟隨與重疊：細節晚一拍 */
const FollowThroughDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)

  /** 點重播 → 卡片重掛載 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.followDemo}
      title="跟隨與重疊"
      desc="真實物體不會每個部分同時停下。主體落定後，細節晚一拍才到位，讀起來有重量。跟依序亮相不同：細節在主體還在動時就起跑，兩段是重疊的。"
      toolbar={
        <MotionButton className="followDemo-replay" onClick={handleReplay}>
          重播
        </MotionButton>
      }
    >
      <DemoCard.Col label="角標晚一拍落定">
        <RewardCard round={round} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default FollowThroughDemo
