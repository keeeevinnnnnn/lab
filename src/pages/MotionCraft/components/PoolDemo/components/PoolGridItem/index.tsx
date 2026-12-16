import {
  POOL_DRAW_OPTIONS,
  type CheckInPrize,
  type PoolDrawResult,
} from "../../../../constants"
import {
  BADGE_POP,
  CELL_RESET,
  CENTER_CELL,
  DRAWS_VARIANTS,
  FLASH_COUNT,
  FLASH_STEP_MS,
  getLandingDelay,
  getSpinDelay,
  getStackZIndex,
  LANDING_HOLD_MS,
  LANDING_ROUNDS,
  LOSER_DIM,
  MOCK_POST_MS,
  RESULT_DELAY_MS,
  RESULT_ENTER,
  MARQUEE_PATH,
  SCATTER_VARIANTS,
  SCATTER_VIEWPORT,
  SHADE_VARIANTS,
  WINNER_POP,
} from "./animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useUnmount } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useRef, useState } from "react"

/**
 * 抽獎階段：
 * idle → 待抽
 * flash → 九格全亮閃兩下
 * spinning → 燈順時針跑，等結果
 * landing → 減速兩圈，最後一圈經過的中獎格留燈
 * done → 停定，展示結果
 **/
type DrawPhase = "idle" | "flash" | "spinning" | "landing" | "done"

type PoolGridItemProps = {
  /** 獎池名 */
  name: string
  /** 單抽花費 */
  cost: number
  /** 九格獎品，格序按列優先 */
  prizes: CheckInPrize[]
}

/** 一個獎池：名稱 → 九宮格 → 1 / 5 / 10 抽；散花進場，抽獎在格內跑 */
const PoolGridItem = memo(({ name, cost, prizes }: PoolGridItemProps) => {
  /** 抽獎階段 */
  const [phase, setPhase] = useState<DrawPhase>("idle")
  /** 燈亮著的格，null 全暗 */
  const [activeCell, setActiveCell] = useState<number | null>(null)
  /** 起跑信號：九格全亮 */
  const [allLit, setAllLit] = useState(false)
  /** 已留燈的中獎格 → 次數 */
  const [wonCounts, setWonCounts] = useState<Map<number, number>>(
    () => new Map(),
  )
  /** 最近一次抽到的結果 */
  const [results, setResults] = useState<PoolDrawResult[] | null>(null)
  /** 容器滾進視口，散花才播 */
  const [isInView, setIsInView] = useState(false)

  /** 容器露出三成 → 起播散花，只播一次 */
  const handleViewportEnter = useMemoizedFn(() => setIsInView(true))

  /** 閃燈 / 跑燈 / 假接口 timer */
  const timerRef = useRef<number>()
  /** 燈目前在路徑第幾位 */
  const ringRef = useRef(0)
  /** 這次抽獎的結果（格序 → 次數），跑燈中等它回來 */
  const resultRef = useRef<Map<number, number> | null>(null)

  /** 燈移到路徑某位 */
  const light = useMemoizedFn((ring: number) => {
    ringRef.current = ring
    setActiveCell(MARQUEE_PATH[ring])
  })

  /** 停定 → 其餘格轉暗 → 一拍後出結果列、按鈕解鎖 */
  const handleLanded = useMemoizedFn((result: Map<number, number>) => {
    setActiveCell(null)
    setPhase("done")
    timerRef.current = window.setTimeout(() => {
      setResults(
        [...result.entries()].map(([cell, count]) => ({
          prize: prizes[cell],
          count,
        })),
      )
    }, RESULT_DELAY_MS)
  })

  /** 結果回來 → 再跑兩圈減速，最後一圈經過中獎格就留燈，停在最後一個中獎格；中間格中獎時燈繞完才收進中間停 */
  const runLanding = useMemoizedFn((result: Map<number, number>) => {
    setPhase("landing")
    const ringLength = MARQUEE_PATH.length
    /** 中間格有中 */
    const hasCenter = result.has(CENTER_CELL)
    /** 外圈中獎格的路徑位置 */
    const winnerRings = [...result.keys()]
      .filter((cell) => cell !== CENTER_CELL)
      .map((cell) => MARQUEE_PATH.indexOf(cell))
    /** 停在順時針最晚經過的那個外圈中獎格；只中中間就停在現在這格 */
    const stopRing = winnerRings.reduce((last, ring) => {
      const distance = (ring - ringRef.current + ringLength) % ringLength
      const lastDistance = (last - ringRef.current + ringLength) % ringLength
      return distance > lastDistance ? ring : last
    }, winnerRings[0] ?? ringRef.current)
    const distance = winnerRings.length
      ? (stopRing - ringRef.current + ringLength) % ringLength || ringLength
      : 0
    /** 外圈總步數：整圈 × 圈數 + 到停格的距離 */
    const total = LANDING_ROUNDS * ringLength + distance
    /** 真正停下的那步：中間格有中就多一步收進中間 */
    const lastIndex = hasCenter ? total + 1 : total
    /** 收進中間停定 */
    const landCenter = () => {
      setActiveCell(CENTER_CELL)
      setWonCounts((prev) =>
        new Map(prev).set(CENTER_CELL, result.get(CENTER_CELL) ?? 0),
      )
      handleLanded(result)
    }
    const step = (index: number) => {
      const ring = (ringRef.current + 1) % ringLength
      light(ring)
      const cell = MARQUEE_PATH[ring]
      // 最後一圈經過的中獎格留燈
      if (index > total - ringLength && result.has(cell))
        setWonCounts((prev) => new Map(prev).set(cell, result.get(cell) ?? 0))
      if (index === total && !hasCenter) return handleLanded(result)
      // 停定前懸半拍
      const hold = index === lastIndex - 1 ? LANDING_HOLD_MS : 0
      timerRef.current = window.setTimeout(
        () => (index === total ? landCenter() : step(index + 1)),
        getLandingDelay(index, lastIndex) + hold,
      )
    }
    step(1)
  })

  /** 起跑：幾步內加速到勻速，順時針跑等結果 */
  const runSpin = useMemoizedFn(() => {
    setPhase("spinning")
    const tick = (step: number) => {
      if (resultRef.current) return runLanding(resultRef.current)
      light((ringRef.current + 1) % MARQUEE_PATH.length)
      timerRef.current = window.setTimeout(
        () => tick(step + 1),
        getSpinDelay(step),
      )
    }
    light(0)
    tick(0)
  })

  /** 起跑信號：九格全亮閃兩下 → 起跑 */
  const runFlash = useMemoizedFn(() => {
    setPhase("flash")
    const toggle = (count: number) => {
      if (count >= FLASH_COUNT * 2) return runSpin()
      setAllLit(count % 2 === 0)
      timerRef.current = window.setTimeout(
        () => toggle(count + 1),
        FLASH_STEP_MS,
      )
    }
    toggle(0)
  })

  /** 點抽獎 → 清上一次結果 → 閃兩下起跑 → 假接口回 N 次結果 */
  const handleDraw = useMemoizedFn((count: number) => {
    if (phase !== "idle" && phase !== "done") return
    setWonCounts(new Map())
    setResults(null)
    resultRef.current = null
    runFlash()
    window.setTimeout(() => {
      /** 假接口：抽 count 次，同一格可重複，九格都抽得到 */
      const result = new Map<number, number>()
      for (let i = 0; i < count; i++) {
        const cell = Math.floor(Math.random() * prizes.length)
        result.set(cell, (result.get(cell) ?? 0) + 1)
      }
      resultRef.current = result
    }, MOCK_POST_MS)
  })

  useUnmount(() => window.clearTimeout(timerRef.current))

  /** 待抽或展示結果中都可以再抽 */
  const canDraw = phase === "idle" || phase === "done"
  /** 停定後沒中的格轉暗 */
  const isSettled = phase === "done"

  return (
    <motion.div
      className={styles.poolGridItem}
      viewport={SCATTER_VIEWPORT}
      onViewportEnter={handleViewportEnter}
    >
      {/* 標題列：獎池名 → 格數 → 單抽花費 */}
      <div className="poolGridItem-header">
        <span className="poolGridItem-name">{name}</span>
        <span className="poolGridItem-meta">{prizes.length} prizes</span>
        <span className="poolGridItem-cost">⭐ {cost} / draw</span>
      </div>
      {/* 九宮格 */}
      <div className="poolGridItem-grid">
        {prizes.map((prize, cell) => {
          /** 這格已留燈的次數 */
          const wonCount = wonCounts.get(cell)
          /** 沒進視口停在散花起點；待抽走散花；留燈就脹一下；停定後沒中的轉暗；抽獎中全亮 */
          const target = !isInView
            ? "enter"
            : wonCount !== undefined
              ? WINNER_POP
              : isSettled
                ? LOSER_DIM
                : phase === "idle"
                  ? "settled"
                  : CELL_RESET
          return (
            <motion.div
              key={prize.id}
              className={clsx(
                "poolGridItem-cell",
                (allLit || cell === activeCell) && "poolGridItem-cell--active",
                wonCount !== undefined && "poolGridItem-cell--won",
              )}
              // 疊在中間格底下的順序：中間最上，其餘按散出順序往下疊
              style={{ zIndex: getStackZIndex(cell) }}
              custom={cell}
              variants={SCATTER_VARIANTS}
              initial="enter"
              animate={target}
            >
              {/* 獎品圖 */}
              <span className="poolGridItem-prizeIcon">{prize.icon}</span>
              {/* 獎品名 */}
              <span className="poolGridItem-prizeLabel">{prize.label}</span>
              {/* 牌疊暗色遮罩：中間格沒有；自己帶 animate，不跟格子在抽獎階段換目標時一起被重置 */}
              {cell !== 4 && (
                <motion.span
                  className="poolGridItem-shade"
                  custom={cell}
                  variants={SHADE_VARIANTS}
                  initial="enter"
                  animate={isInView ? "settled" : "enter"}
                />
              )}
              {/* 中獎次數徽章 */}
              {wonCount !== undefined && (
                <motion.span {...BADGE_POP} className="poolGridItem-badge">
                  ×{wonCount}
                </motion.span>
              )}
            </motion.div>
          )
        })}
      </div>
      {/* 抽獎鈕列：1 / 5 / 10 抽 */}
      <motion.div
        className="poolGridItem-draws"
        variants={DRAWS_VARIANTS}
        initial="enter"
        animate={isInView ? "settled" : "enter"}
      >
        {POOL_DRAW_OPTIONS.map((count) => (
          <MotionButton
            key={count}
            className={clsx(
              "poolGridItem-draw",
              !canDraw && "poolGridItem-draw--busy",
            )}
            disabled={!canDraw}
            onClick={() => handleDraw(count)}
          >
            {count} Draw
            <span className="poolGridItem-drawCost">⭐ ×{count * cost}</span>
          </MotionButton>
        ))}
      </motion.div>
      {/* 這次抽到的結果 */}
      {results && (
        <motion.div {...RESULT_ENTER} className="poolGridItem-result">
          You got:
          {results.map((result) => (
            <span key={result.prize.id} className="poolGridItem-resultItem">
              {result.prize.icon}×{result.count}
            </span>
          ))}
        </motion.div>
      )}
    </motion.div>
  )
})

export default PoolGridItem
