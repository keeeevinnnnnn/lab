import useDemoVariant from "../../hooks/useDemoVariant"
import type { PoolRollVariant } from "../../types"
import DemoCard from "../DemoCard"
import { getPoolRollKeyframes, getPoolRollTiming } from "./animations"
import {
  buildPoolRollItems,
  POOL_ROLL_LIMIT,
  POOL_ROLL_OPTIONS,
  POOL_ROLL_START,
  POOL_ROLL_STEP_LARGE,
  POOL_ROLL_STEP_SMALL,
} from "./constants"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import { memo, useEffect, useMemo, useRef, useState } from "react"

type ColumnProps = {
  /** 當前捲法 */
  variant: PoolRollVariant
  /** 數字帶由上到下的數字 */
  cells: number[]
  /** 在會動的幾條裡由左數第幾條 */
  movingIndex: number
}

/** 一位數字 */
const Column = memo(({ variant, cells, movingIndex }: ColumnProps) => {
  /** 數字帶 */
  const stripRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    /** 捲幾格 */
    const steps = cells.length - 1
    if (!stripRef.current || !steps) return
    const roll = stripRef.current.animate(
      getPoolRollKeyframes(steps),
      getPoolRollTiming(variant, steps, movingIndex),
    )
    return () => roll.cancel()
  }, [variant, cells, movingIndex])

  return (
    <span className="poolRollDemo-column">
      <span ref={stripRef} className="poolRollDemo-strip">
        {cells.map((digit, index) => (
          <span key={index} className="poolRollDemo-cell">
            {digit}
          </span>
        ))}
      </span>
    </span>
  )
})

/** 逐位滾輪換值：照進位量捲與從 0 重捲兩種捲法 */
const PoolRollDemo = memo(() => {
  /** 當前捲法 */
  const { variant, changeVariant } = useDemoVariant(POOL_ROLL_OPTIONS, "carry")
  /** 這一次從多少換到多少，單位是分 */
  const [roll, setRoll] = useState({
    from: POOL_ROLL_START,
    to: POOL_ROLL_START + POOL_ROLL_STEP_SMALL,
    playKey: 0,
  })

  /** 當前捲法的說明 */
  const note =
    POOL_ROLL_OPTIONS.find((option) => option.value === variant)?.note ?? ""
  /** 金額的每一格 */
  const items = useMemo(
    () => buildPoolRollItems(roll.from, roll.to, variant),
    [roll.from, roll.to, variant],
  )

  /** 加碼，超過上限就先回到起始金額 */
  const add = useMemoizedFn((amount: number) =>
    setRoll((prev) => {
      const from =
        prev.to + amount >= POOL_ROLL_LIMIT ? POOL_ROLL_START : prev.to
      return { from, to: from + amount, playKey: prev.playKey + 1 }
    }),
  )

  /** 小幅加碼 */
  const handleSmall = useMemoizedFn(() => add(POOL_ROLL_STEP_SMALL))
  /** 大幅加碼 */
  const handleLarge = useMemoizedFn(() => add(POOL_ROLL_STEP_LARGE))
  /** 同一次換值再播一次 */
  const handleReplay = useMemoizedFn(() =>
    setRoll((prev) => ({ ...prev, playKey: prev.playKey + 1 })),
  )

  return (
    <DemoCard
      className={styles.poolRollDemo}
      title="逐位滾輪換值"
      variant={variant}
      variantOptions={POOL_ROLL_OPTIONS}
      onVariantChange={changeVariant}
      desc="大數字被刷新時，每一位捲幾格照實際進位的次數算：加一點點只有後面幾位在轉，加很多前面幾位才跟著動，變動的大小看得出來。"
      note={note}
      onReplay={handleReplay}
      controls={[
        { label: "加 ₱440", onClick: handleSmall },
        { label: "加 ₱12,345.67", onClick: handleLarge },
      ]}
    >
      <DemoCard.Col>
        <div className="poolRollDemo-board">
          <span className="poolRollDemo-label">Prize Pool</span>
          {/* 金額：幣別 → 每一位 */}
          <div className="poolRollDemo-amount">
            <span className="poolRollDemo-char">₱</span>
            {items.map((item) =>
              item.cells ? (
                <Column
                  key={`${variant}-${roll.playKey}-${item.value}`}
                  variant={variant}
                  cells={item.cells}
                  movingIndex={item.movingIndex}
                />
              ) : (
                <span key={item.value} className="poolRollDemo-char">
                  {item.char}
                </span>
              ),
            )}
          </div>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default PoolRollDemo
