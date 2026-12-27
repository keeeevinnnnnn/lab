import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import {
  settleShiftStagger,
  SHIFT_STAGGER_INITIAL,
  SHIFT_STAGGER_LEAVE_MS,
  SHIFT_STAGGER_OPTIONS,
  SHIFT_STAGGER_ROWS,
} from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { type CSSProperties, memo, useState } from "react"

/** 補位按距離錯拍：近的先動與一起動兩版 */
const ShiftStaggerDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(
    SHIFT_STAGGER_OPTIONS,
    "stagger",
  )
  /** 清單的狀態 */
  const [list, setList] = useState(SHIFT_STAGGER_INITIAL)

  // 被領走的那一項淡完 → 搬到最下面，後面幾項補上來
  useTimeout(
    () => setList((prev) => settleShiftStagger(prev, variant === "stagger")),
    list.leaving ? SHIFT_STAGGER_LEAVE_MS : undefined,
  )

  /** 當前版本的說明 */
  const note =
    SHIFT_STAGGER_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  /** 領取某一項，上一項還在淡就不理 */
  const handleClaim = useMemoizedFn((value: number) =>
    setList((prev) => (prev.leaving ? prev : { ...prev, leaving: value })),
  )

  /** 全部回到還沒領 */
  const handleReplay = useMemoizedFn(() => setList(SHIFT_STAGGER_INITIAL))

  return (
    <DemoCard
      className={styles.shiftStaggerDemo}
      title="補位按距離錯拍"
      variant={variant}
      variantOptions={SHIFT_STAGGER_OPTIONS}
      onVariantChange={changeVariant}
      desc="清單裡有一項被領走、搬到最下面時，後面幾項不要同一刻一起往上補：緊接著的那一項先動，越遠的越晚動，看得出空位是從哪裡被填上的。"
      note={note}
      onReplay={handleReplay}
    >
      <DemoCard.Col>
        <div
          className="shiftStaggerDemo-list"
          style={{ "--row-count": SHIFT_STAGGER_ROWS.length } as CSSProperties}
        >
          {SHIFT_STAGGER_ROWS.map((row) => {
            /** 這一項領過了沒 */
            const isClaimed = list.claimed.includes(row.value)
            return (
              <div
                key={row.value}
                className={clsx(
                  "shiftStaggerDemo-row",
                  isClaimed && "shiftStaggerDemo-row--claimed",
                  list.leaving === row.value && "shiftStaggerDemo-row--leaving",
                  list.arrived === row.value && "shiftStaggerDemo-row--arrived",
                )}
                style={
                  {
                    "--row-index": list.order.indexOf(row.value),
                    "--row-delay": `${list.delays[row.value] ?? 0}ms`,
                  } as CSSProperties
                }
              >
                <span className="shiftStaggerDemo-name">{row.name}</span>
                <span className="shiftStaggerDemo-amount">{row.amount}</span>
                <MotionButton
                  className="shiftStaggerDemo-btn"
                  disabled={isClaimed}
                  onClick={() => handleClaim(row.value)}
                >
                  {isClaimed ? "Claimed" : "Claim"}
                </MotionButton>
              </div>
            )
          })}
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ShiftStaggerDemo
