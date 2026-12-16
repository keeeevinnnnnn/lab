import { CHRISTMAS_CYCLE } from "../../../../constants"
import {
  buildCycleFillTransition,
  CYCLE_CANDY_ROLL,
  CYCLE_COMPLETE_TRANSITION,
  CYCLE_ENTER,
  CYCLE_PUNCH_KEYFRAMES,
  CYCLE_RESET_HOLD_MS,
  CYCLE_UPDATE_TRANSITION,
} from "./animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import { useMemoizedFn, useUnmount, useUpdateEffect } from "ahooks"
import { animate, motion, useMotionValue, useTransform } from "framer-motion"
import { memo, useRef, useState } from "react"

type CycleMissionProps = {
  /** 累計投注 */
  betTotal: number
}

/** 循環任務：標題 → 任務名 & 每輪獎勵 → 完成輪數 & 進度 & 棒棒糖條 → Bet 鈕 */
const CycleMission = memo(({ betTotal }: CycleMissionProps) => {
  const { title, target, parolPerCycle } = CHRISTMAS_CYCLE
  /** 已完成輪數 */
  const timesCompleted = Math.floor(betTotal / target)
  /** 本輪進度百分比 */
  const percent = ((betTotal % target) / target) * 100
  /** 條的填充 0 → 100 */
  const fill = useMotionValue(0)
  const x = useTransform(fill, (v) => `${v - 100}%`)
  const roll = useTransform(fill, (v) => (v / 100) * CYCLE_CANDY_ROLL)
  const amountText = useTransform(fill, (v) =>
    formatThousand(Math.round((target * v) / 100), 0),
  )
  /** 輪數 & 獎勵 chip，入帳時 punch */
  const timesRef = useRef<HTMLSpanElement>(null)
  const prizeRef = useRef<HTMLElement>(null)
  /** 畫面上的輪數：滿一輪時等條衝到滿格那一刻才跳，不跟 betTotal 同步 */
  const [shownTimes, setShownTimes] = useState(timesCompleted)
  /** 上一次的輪數，判斷這次投注有沒有滿一輪 */
  const prevTimesRef = useRef(timesCompleted)
  /** 歸零排程 */
  const timerRef = useRef<number>()

  useUnmount(() => window.clearTimeout(timerRef.current))

  /** 進視口 → 區塊落定後條從 0 長到本輪進度 */
  const handleViewportEnter = useMemoizedFn(() => {
    animate(fill, percent, buildCycleFillTransition(percent))
  })

  /** 投注進來 → 沒滿一輪就滑到新值；滿了先衝到滿格、輪數與獎勵 punch、歸零再長到餘數 */
  useUpdateEffect(() => {
    const completed = timesCompleted > prevTimesRef.current
    prevTimesRef.current = timesCompleted
    if (!completed) {
      animate(fill, percent, CYCLE_UPDATE_TRANSITION)
      return
    }
    animate(fill, 100, CYCLE_COMPLETE_TRANSITION).then(() => {
      setShownTimes(timesCompleted)
      if (timesRef.current)
        animate(timesRef.current, CYCLE_PUNCH_KEYFRAMES, { duration: 0.3 })
      if (prizeRef.current)
        animate(prizeRef.current, CYCLE_PUNCH_KEYFRAMES, { duration: 0.3 })
      timerRef.current = window.setTimeout(() => {
        fill.set(0)
        animate(fill, percent, CYCLE_UPDATE_TRANSITION)
      }, CYCLE_RESET_HOLD_MS)
    })
  }, [betTotal])

  return (
    <motion.section
      className={styles.cycleMission}
      {...CYCLE_ENTER}
      onViewportEnter={handleViewportEnter}
    >
      {/* 標題 */}
      <h3 className="cycleMission-title">
        <span className="cycleMission-star">✦</span>
        CHRISTMAS MISSION
        <span className="cycleMission-star">✦</span>
      </h3>
      {/* 任務名 & 每輪獎勵 */}
      <div className="cycleMission-head">
        <span className="cycleMission-name">
          <span className="cycleMission-star">✦</span>
          {title}
        </span>
        <motion.b ref={prizeRef} className="cycleMission-prize">
          <span className="cycleMission-star">✦</span>
          {parolPerCycle} PAROL
        </motion.b>
      </div>
      {/* 進度卡 & Bet 鈕 */}
      <div className="cycleMission-body">
        <div className="cycleMission-task">
          {/* 完成輪數 & 當前 / 目標 */}
          <div className="cycleMission-row">
            <span className="cycleMission-done">
              Times Completed:{" "}
              <motion.span ref={timesRef} className="cycleMission-times">
                {shownTimes}
              </motion.span>
            </span>
            <span className="cycleMission-amount">
              <motion.span>{amountText}</motion.span> /{" "}
              {formatThousand(target, 0)}
            </span>
          </div>
          {/* 軌道 → 填充 → 條紋 & 高光 */}
          <div className="cycleMission-track">
            <motion.div className="cycleMission-fill" style={{ x }}>
              <motion.span
                className="cycleMission-stripes"
                style={{ x: roll }}
              />
              <span className="cycleMission-gloss" />
            </motion.div>
          </div>
        </div>
        <MotionButton className="cycleMission-bet">Bet</MotionButton>
      </div>
    </motion.section>
  )
})

export default CycleMission
