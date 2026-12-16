import { ANTICIPATION_SQUASH } from "../../animations"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { motion } from "framer-motion"
import { memo, useState } from "react"

type RewardCoinProps = {
  /** 重播輪次，變了就重掛載 */
  round: number
}

/** 獎勵幣 */
const RewardCoin = memo(({ round }: RewardCoinProps) => (
  <div className="anticipationDemo-stage">
    <motion.div
      key={round}
      className="anticipationDemo-coin"
      {...ANTICIPATION_SQUASH}
    >
      ₱500
    </motion.div>
  </div>
))

/** 預備動作：先縮再彈 */
const AnticipationDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)

  /** 點揭曉 → 重播 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.anticipationDemo}
      title="預備動作"
      desc="大動作前先往反方向收一下，像起跳前蹲。只給揭曉、領獎這種有結果的時刻，按鈕回饋不要用，會拖慢手感。"
      toolbar={
        <MotionButton
          className="anticipationDemo-replay"
          onClick={handleReplay}
        >
          揭曉
        </MotionButton>
      }
    >
      <DemoCard.Col label="先縮 0.9 → 1.12 → 1">
        <RewardCoin round={round} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default AnticipationDemo
