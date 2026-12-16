import { CRAFT_ITEM_VARIANTS, CRAFT_LIST_VARIANTS } from "../../animations"
import { STAGGER_CARD_LABELS } from "../../constants"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { motion } from "framer-motion"
import { memo, useState } from "react"

type CardListProps = {
  /** 重播輪次，變了就重掛載 */
  round: number
}

/** 假遊戲卡列表 */
const CardList = memo(({ round }: CardListProps) => (
  <motion.ul
    key={round}
    className="staggerDemo-list"
    variants={CRAFT_LIST_VARIANTS}
    initial="enter"
    animate="settled"
  >
    {STAGGER_CARD_LABELS.map((label) => (
      <motion.li
        key={label}
        className="staggerDemo-card"
        variants={CRAFT_ITEM_VARIANTS}
      >
        <span className="staggerDemo-cover" />
        <span className="staggerDemo-name">{label}</span>
      </motion.li>
    ))}
  </motion.ul>
))

/** 列表進場編排：父層 variants + enter / settled */
const StaggerDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)

  /** 點重播 → 列表重掛載 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.staggerDemo}
      title="列表進場編排"
      desc="結構抄 motion-primitives 的父層 variants，參數換我們的：位移給足 48、power3Out 長尾、淡入分軌、stagger 與時長比 1/7。"
      toolbar={
        <MotionButton className="staggerDemo-replay" onClick={handleReplay}>
          重播
        </MotionButton>
      }
    >
      <DemoCard.Col label="stagger 0.12 · y 48 · 分軌">
        <CardList round={round} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default StaggerDemo
