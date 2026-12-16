import { POPOVER_FROM_TRIGGER } from "../../animations"
import { POPOVER_MENU_ITEMS } from "../../constants"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useState } from "react"

/** 觸發鈕 + 彈層選單 */
const PopoverCol = memo(() => {
  /** 彈層開啟中 */
  const [open, setOpen] = useState(false)

  /** 點觸發鈕 → 開關彈層 */
  const handleToggle = useMemoizedFn(() => setOpen((prev) => !prev))

  return (
    <div className="popoverDemo-anchor">
      <MotionButton className="popoverDemo-trigger" onClick={handleToggle}>
        {open ? "Close" : "Menu"}
      </MotionButton>
      {/* 彈層 */}
      <AnimatePresence>
        {open && (
          <motion.ul className="popoverDemo-panel" {...POPOVER_FROM_TRIGGER}>
            {POPOVER_MENU_ITEMS.map((item) => (
              <li key={item} className="popoverDemo-item">
                {item}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
})

/** 彈層起點：從 0.93 綁觸發鈕長出 */
const PopoverOriginDemo = memo(() => (
  <DemoCard
    className={styles.popoverDemo}
    title="彈層從哪長出來"
    desc="不從 scale 0 起，起點 0.9 以上；transform-origin 綁觸發它的那顆鈕，不留 center。"
  >
    <DemoCard.Col label="scale 0.93 · origin 觸發鈕">
      <PopoverCol />
    </DemoCard.Col>
  </DemoCard>
))

export default PopoverOriginDemo
