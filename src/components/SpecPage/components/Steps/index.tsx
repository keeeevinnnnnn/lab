import { SPEC_NAV_MOVE } from "../../animations"
import { useSpec } from "../../context"
import type { SpecStep } from "../../types"
import History from "../History"
import Rich from "../Rich"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useId, useState } from "react"

type StepsProps = {
  /** 照先後順序的每一步 */
  items: SpecStep[]
}

/** 照先後順序走的步驟：步驟列 → 目前這一步的說明 */
const Steps = memo(({ items }: StepsProps) => {
  /** 右側畫面目前的情境 & 換畫面 */
  const { sceneKey, onPick } = useSpec()
  /** 走到第幾步 */
  const [index, setIndex] = useState(0)
  /** 這一組步驟的選中底 */
  const layoutId = useId()

  const step = items[index]

  /** 點某一步 → 走到那一步，畫面跟著換 */
  const handleSelect = useMemoizedFn((next: number) => {
    const target = items[next]
    if (!target) return
    setIndex(next)
    onPick(target.scene)
  })

  /** 畫面被換走後，再顯示目前這一步 */
  const handleShow = useMemoizedFn(() => handleSelect(index))

  return (
    <div className={styles.specSteps}>
      {/* 步驟列 */}
      <div className="specSteps-track">
        {items.map((item, i) => (
          <MotionButton
            key={item.label}
            className={clsx(
              "specSteps-item",
              i === index && "specSteps-item--active",
            )}
            onClick={() => handleSelect(i)}
          >
            {i === index && (
              <motion.span
                className="specSteps-bg"
                layoutId={layoutId}
                layoutDependency={index}
                transition={SPEC_NAV_MOVE}
              />
            )}
            <span className="specSteps-no">{i + 1}</span>
            <span className="specSteps-label">{item.label}</span>
          </MotionButton>
        ))}
      </div>

      {/* 目前這一步 */}
      {step && (
        <div className="specSteps-detail">
          <div className="specSteps-detailHead">
            <strong className="specSteps-detailTitle">{step.label}</strong>
            {step.note && <History note={step.note} />}
            <MotionButton className="specSection-play" onClick={handleShow}>
              {step.scene === sceneKey ? "顯示中" : "▸ 畫面"}
            </MotionButton>
          </div>
          <div className="specSection-text">
            <Rich text={step.lines.map((line) => `· ${line}`).join("\n")} />
          </div>
        </div>
      )}
    </div>
  )
})

export default Steps
