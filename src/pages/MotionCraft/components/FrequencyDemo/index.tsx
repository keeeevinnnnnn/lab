import {
  HIGHLIGHT_INSTANT_TRANSITION,
  HIGHLIGHT_SLIDE_TRANSITION,
} from "../../animations"
import { FREQUENCY_OPTIONS } from "../../constants"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useState, type KeyboardEvent } from "react"

/** 可點可鍵盤上下的選項列 */
const OptionList = memo(() => {
  /** 選中序號 */
  const [active, setActive] = useState(0)
  /** 最近一次是鍵盤移選中 */
  const [viaKeyboard, setViaKeyboard] = useState(false)

  /** 選中底過場 */
  const highlightTransition = viaKeyboard
    ? HIGHLIGHT_INSTANT_TRANSITION
    : HIGHLIGHT_SLIDE_TRANSITION

  /** 點選項 → 選中 */
  const handleSelect = useMemoizedFn((index: number) => {
    setViaKeyboard(false)
    setActive(index)
  })

  /** ↑↓ → 移動選中 */
  const handleKeyDown = useMemoizedFn((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setViaKeyboard(true)
      setActive((prev) => Math.min(prev + 1, FREQUENCY_OPTIONS.length - 1))
    }
    if (e.key === "ArrowUp") {
      e.preventDefault()
      setViaKeyboard(true)
      setActive((prev) => Math.max(prev - 1, 0))
    }
  })

  return (
    <div className="frequencyDemo-list" tabIndex={0} onKeyDown={handleKeyDown}>
      {FREQUENCY_OPTIONS.map((label, index) => {
        const isActive = index === active
        return (
          <MotionButton
            key={label}
            className={clsx(
              "frequencyDemo-item",
              isActive && "frequencyDemo-item--active",
            )}
            onClick={() => handleSelect(index)}
          >
            {/* 選中底 */}
            {isActive && (
              <motion.span
                className="frequencyDemo-highlight"
                layoutId="frequencyHighlight"
                transition={highlightTransition}
              />
            )}
            <span className="frequencyDemo-label">{label}</span>
          </MotionButton>
        )
      })}
    </div>
  )
})

/** 選中底：點擊滑動，鍵盤瞬切 */
const FrequencyDemo = memo(() => (
  <DemoCard
    className={styles.frequencyDemo}
    title="選中底滑過去，鍵盤除外"
    desc="點選項時選中底滑過去，告訴你選中從哪移到哪。點進列表後改用 ↑↓ 試：鍵盤一按就要到，不等滑動。"
  >
    <DemoCard.Col label="點擊滑・鍵盤瞬切">
      <OptionList />
    </DemoCard.Col>
  </DemoCard>
))

export default FrequencyDemo
