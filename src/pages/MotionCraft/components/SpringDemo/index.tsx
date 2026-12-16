import { RETARGET_SPRINGS } from "../../animations"
import { SPRING_BOUNCE_OPTIONS, SPRING_TRACK_SLOTS } from "../../constants"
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

/** 四格軌道與滑塊 */
const Track = memo(({ active, transition, onSelect }: TrackProps) => (
  <div className="springDemo-track">
    {/* 滑塊 */}
    <motion.span
      className="springDemo-knob"
      initial={false}
      animate={{ x: `${active * 100}%` }}
      transition={transition}
    />
    {/* 格位 */}
    {SPRING_TRACK_SLOTS.map((slot) => (
      <MotionButton
        key={slot}
        className={clsx(
          "springDemo-slot",
          slot === active && "springDemo-slot--active",
        )}
        onClick={() => onSelect(slot)}
      >
        {slot + 1}
      </MotionButton>
    ))}
  </div>
))

/** 可打斷位移：spring 換目標立刻跟上 */
const SpringDemo = memo(() => {
  /** 選中格位 */
  const [active, setActive] = useState(0)
  /** spring 彈性 */
  const [bounce, setBounce] = useState(0)

  /** 點格位 → 滑塊移動 */
  const handleSelect = useMemoizedFn((slot: number) => setActive(slot))
  /** 點彈性選項 → 換 spring */
  const handleBounce = useMemoizedFn((value: number) => setBounce(value))

  return (
    <DemoCard
      className={styles.springDemo}
      title="會被打斷的位移用 spring"
      desc="點 2 → 滑塊還在路上馬上點 4。spring 前段就走完大半，被打斷時換目標立刻跟上，不像 tween 每次重新計時整段。bounce 0 給 UI，0.15 帶一點彈性，0.3 以上只給遊戲感時刻。"
      toolbar={
        <div className="springDemo-bounces">
          {SPRING_BOUNCE_OPTIONS.map((option) => (
            <MotionButton
              key={option.value}
              className={clsx(
                "springDemo-bounce",
                option.value === bounce && "springDemo-bounce--active",
              )}
              onClick={() => handleBounce(option.value)}
            >
              {option.label}
            </MotionButton>
          ))}
        </div>
      }
    >
      <DemoCard.Col label={`spring 0.3s · bounce ${bounce}`}>
        <Track
          active={active}
          transition={RETARGET_SPRINGS[bounce]}
          onSelect={handleSelect}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default SpringDemo
