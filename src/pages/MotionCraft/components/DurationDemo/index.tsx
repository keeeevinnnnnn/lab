import { DROPDOWN_FAST } from "../../animations"
import { DROPDOWN_OPTIONS } from "../../constants"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useState } from "react"

/** 下拉選擇器 */
const DropdownCol = memo(() => {
  /** 下拉展開中 */
  const [open, setOpen] = useState(false)
  /** 選中項 */
  const [selected, setSelected] = useState(DROPDOWN_OPTIONS[0])

  /** 點選擇器 → 開關下拉 */
  const handleToggle = useMemoizedFn(() => setOpen((prev) => !prev))

  /** 點選項 → 選中並收起 */
  const handleSelect = useMemoizedFn((option: string) => {
    setSelected(option)
    setOpen(false)
  })

  return (
    <div className="durationDemo-anchor">
      <MotionButton className="durationDemo-select" onClick={handleToggle}>
        {selected}
      </MotionButton>
      {/* 下拉選項 */}
      <AnimatePresence>
        {open && (
          <motion.ul className="durationDemo-panel" {...DROPDOWN_FAST}>
            {DROPDOWN_OPTIONS.map((option) => (
              <li key={option}>
                <MotionButton
                  className="durationDemo-option"
                  onClick={() => handleSelect(option)}
                >
                  {option}
                </MotionButton>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
})

/** 互動時長：180ms 下拉 */
const DurationDemo = memo(() => (
  <DemoCard
    className={styles.durationDemo}
    title="互動動畫多快"
    desc="互動回饋 300ms 以內，180ms 比 400ms 讀成更快；進場演出另計，不套這條。"
  >
    <DemoCard.Col label="180ms">
      <DropdownCol />
    </DemoCard.Col>
  </DemoCard>
))

export default DurationDemo
