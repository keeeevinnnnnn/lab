import {
  EASE_DEMO_DURATION_OPTIONS,
  EASE_DEMO_OPTIONS,
  EASE_DEMO_SLOW,
} from "../../constants"
import DemoCard from "../DemoCard"
import {
  buildEaseBaselineEnter,
  buildEaseRecipeEnter,
  type EaseDemoKey,
} from "./animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion, type MotionProps } from "framer-motion"
import { memo, useState } from "react"

type EaseCardProps = {
  /** 這一欄的進場 */
  enter: MotionProps
}

/** 獎勵卡：標題 → 金額 */
const EaseCard = memo(({ enter }: EaseCardProps) => (
  <motion.div className="easeDemo-card" {...enter}>
    <span className="easeDemo-title">Weekly Reward</span>
    <span className="easeDemo-amount">₱1,200</span>
  </motion.div>
))

/** 進場默認曲線：內建 easeOut 對照 EASE 各條曲線，可切時長與慢放 */
const EaseDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)
  /** 右欄曲線 */
  const [easeKey, setEaseKey] = useState<EaseDemoKey>("power3Out")
  /** 時長（秒） */
  const [duration, setDuration] = useState(0.8)
  /** 慢放中 */
  const [isSlow, setIsSlow] = useState(false)

  /** 時長倍率 */
  const slow = isSlow ? EASE_DEMO_SLOW : 1

  /** 點重播 → 兩欄重掛載 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))
  /** 點曲線 → 換右欄並重播 */
  const handleEase = useMemoizedFn((value: EaseDemoKey) => {
    setEaseKey(value)
    setRound((prev) => prev + 1)
  })
  /** 點時長 → 兩欄換時長並重播 */
  const handleDuration = useMemoizedFn((value: number) => {
    setDuration(value)
    setRound((prev) => prev + 1)
  })
  /** 點慢放 → 開關慢放並重播 */
  const handleSlow = useMemoizedFn(() => {
    setIsSlow((prev) => !prev)
    setRound((prev) => prev + 1)
  })

  return (
    <DemoCard
      className={styles.easeDemo}
      title="進場默認曲線"
      desc="內建的 easeOut 是所有 out 曲線裡最平的一條。power3Out 前 20% 時間走完約 60% 路程，剩下長尾慢慢落定；淡入另走 0.3s 線性一軌，眼睛才會一路跟著卡片滑到位。看不出差別就開慢放。"
      toolbar={
        <div className="easeDemo-toolbar">
          {EASE_DEMO_OPTIONS.map((option) => (
            <MotionButton
              key={option.value}
              className={clsx(
                "easeDemo-option",
                option.value === easeKey && "easeDemo-option--active",
              )}
              onClick={() => handleEase(option.value)}
            >
              {option.label}
            </MotionButton>
          ))}
          {EASE_DEMO_DURATION_OPTIONS.map((option) => (
            <MotionButton
              key={option.value}
              className={clsx(
                "easeDemo-option",
                option.value === duration && "easeDemo-option--active",
              )}
              onClick={() => handleDuration(option.value)}
            >
              {option.label}
            </MotionButton>
          ))}
          <MotionButton
            className={clsx(
              "easeDemo-option",
              isSlow && "easeDemo-option--active",
            )}
            onClick={handleSlow}
          >
            慢放 {EASE_DEMO_SLOW}x
          </MotionButton>
          <MotionButton className="easeDemo-replay" onClick={handleReplay}>
            重播
          </MotionButton>
        </div>
      }
    >
      <DemoCard.Col label="內建 easeOut">
        {/* 重播輪次變了就重掛載 */}
        <EaseCard key={round} enter={buildEaseBaselineEnter(duration, slow)} />
      </DemoCard.Col>
      <DemoCard.Col label={`${easeKey} · 淡入分軌`}>
        <EaseCard
          key={round}
          enter={buildEaseRecipeEnter(easeKey, duration, slow)}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default EaseDemo
