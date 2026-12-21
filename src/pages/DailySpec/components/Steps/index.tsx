import { DAILY_SPEC_NAV_MOVE } from "../../animations"
import type { DailySpecSceneKey, DailySpecStep } from "../../types"
import History from "../History"
import Rich from "../Rich"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useState } from "react"

type StepsProps = {
  /** 照先後順序的每一步 */
  items: DailySpecStep[]
  /** 右側畫面目前的情境，手動操作過就是 null */
  sceneKey: DailySpecSceneKey | null
  /** 走到某一步 → 畫面換成那一步 */
  onPick: (value: DailySpecSceneKey) => void
  /** 點了這一頁有的小節 */
  onJump: (no: string) => void
}

/** 照先後順序走的步驟：步驟列 → 目前這一步的說明 */
const Steps = memo(({ items, sceneKey, onPick, onJump }: StepsProps) => {
  /** 走到第幾步 */
  const [index, setIndex] = useState(0)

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
                layoutId="dailySpecStep"
                transition={DAILY_SPEC_NAV_MOVE}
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
            <Rich
              text={step.lines.map((line) => `· ${line}`).join("\n")}
              onJump={onJump}
            />
          </div>
        </div>
      )}
    </div>
  )
})

export default Steps
