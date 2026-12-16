import { DISTANCE_SPRINGS } from "../../animations"
import { DISTANCE_TRACK_SLOTS } from "../../constants"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion, type Transition } from "framer-motion"
import { memo, useState } from "react"

type TrackProps = {
  /** 選中格位 */
  active: number
  /** 滑塊過場 */
  transition: Transition
  /** 點格位 */
  onSelect: (slot: number) => void
}

/** 六格軌道與滑塊 */
const Track = memo(({ active, transition, onSelect }: TrackProps) => (
  <div className="distanceDemo-track">
    {/* 滑塊 */}
    <motion.span
      className="distanceDemo-knob"
      initial={false}
      animate={{ x: `${active * 100}%` }}
      transition={transition}
    />
    {/* 格位 */}
    {DISTANCE_TRACK_SLOTS.map((slot) => (
      <MotionButton
        key={slot}
        className={clsx(
          "distanceDemo-slot",
          slot === active && "distanceDemo-slot--active",
        )}
        onClick={() => onSelect(slot)}
      >
        {slot + 1}
      </MotionButton>
    ))}
  </div>
))

/** 距離決定時長：時長隨距離增加 */
const DistanceDemo = memo(() => {
  /** 選中格位與這次滑過的格數 */
  const [move, setMove] = useState({ active: 0, slots: 0 })

  /** 點格位 → 記下滑過幾格 → 滑塊移動 */
  const handleSelect = useMemoizedFn((slot: number) =>
    setMove((prev) => ({ active: slot, slots: Math.abs(slot - prev.active) })),
  )

  return (
    <DemoCard
      className={styles.distanceDemo}
      title="距離決定時長"
      desc="先點 2 再點 1，再點 6。滑 1 格和滑 5 格若都用 0.3s，遠的那次速度是近的五倍，讀成急；時長跟著距離加，但只加開根號那麼多，遠的才不會拖。"
    >
      <DemoCard.Col label="0.2 + 0.1 × √格數">
        <Track
          active={move.active}
          transition={DISTANCE_SPRINGS[move.slots]}
          onSelect={handleSelect}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default DistanceDemo
