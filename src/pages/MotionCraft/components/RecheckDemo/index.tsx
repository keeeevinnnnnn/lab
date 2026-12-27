import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import {
  getRecheckFailed,
  RECHECK_INITIAL,
  RECHECK_ITEM_MS,
  RECHECK_ITEMS,
  RECHECK_OPTIONS,
  settleRecheck,
} from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { type CSSProperties, memo, useEffect, useState } from "react"

/** 資格一條一條重新檢查：一條一條與一起出結果兩版 */
const RecheckDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(RECHECK_OPTIONS, "queue")
  /** 資格檢查的狀態 */
  const [check, setCheck] = useState(RECHECK_INITIAL)

  /** 還沒過的條件 */
  const failed = getRecheckFailed(check.passed)
  /** 是不是正在檢查 */
  const isRunning = check.running.length > 0
  /** 是不是全部過了 */
  const isReady = failed.length === 0
  /** 一起出結果的版本要等的時間：幾條就等幾倍 */
  const waitMs = RECHECK_ITEM_MS * (variant === "queue" ? 1 : failed.length)

  // 正在檢查的那幾條到時間 → 過了
  useEffect(() => {
    if (!isRunning) return
    const timer = window.setTimeout(
      () => setCheck((prev) => settleRecheck(prev, variant === "queue")),
      waitMs,
    )
    return () => window.clearTimeout(timer)
  }, [check.running, isRunning, variant, waitMs])

  /** 當前版本的說明 */
  const note =
    RECHECK_OPTIONS.find((option) => option.value === variant)?.note ?? ""
  /** 標題 */
  const title = isReady ? "You're eligible" : "Not eligible yet"
  /** 標題下的說明 */
  const sub = isReady
    ? "All conditions met"
    : `${failed.length} left${isRunning ? ", checking again" : ""}`

  /** 重新檢查：一條一條的版本先查第一條，另一版全部一起查 */
  const handleRetry = useMemoizedFn(() =>
    setCheck((prev) => ({
      ...prev,
      running: variant === "queue" ? failed.slice(0, 1) : failed,
    })),
  )

  /** 回到還沒過的樣子 */
  const handleReplay = useMemoizedFn(() => setCheck(RECHECK_INITIAL))

  return (
    <DemoCard
      className={styles.recheckDemo}
      title="資格一條一條重新檢查"
      variant={variant}
      variantOptions={RECHECK_OPTIONS}
      onVariantChange={changeVariant}
      desc="資格沒過、按了重新檢查之後，沒過的條件排隊一條一條查：正在查的那條亮著，過一條標題上的「還剩幾條」就少一，進度條往右長一段。會員看得出現在卡在哪一條。"
      note={note}
      onReplay={handleReplay}
    >
      <DemoCard.Col>
        <div
          className={clsx(
            "recheckDemo-panel",
            isReady && "recheckDemo-panel--ready",
          )}
        >
          {/* 標題 & 還剩幾條 & 按鈕 */}
          <div className="recheckDemo-head">
            <div className="recheckDemo-headText">
              <p className="recheckDemo-title">{title}</p>
              <p className="recheckDemo-sub">{sub}</p>
            </div>
            {!isReady && !isRunning && (
              <MotionButton className="recheckDemo-btn" onClick={handleRetry}>
                Check again
              </MotionButton>
            )}
            {isReady && (
              <MotionButton className="recheckDemo-btn recheckDemo-btn--go">
                Claim
              </MotionButton>
            )}
          </div>

          {/* 進度條 */}
          <div className="recheckDemo-track">
            <span
              className="recheckDemo-fill"
              style={
                {
                  "--pass-ratio": check.passed.length / RECHECK_ITEMS.length,
                } as CSSProperties
              }
            />
          </div>

          {/* 條件清單 */}
          <ul className="recheckDemo-list">
            {RECHECK_ITEMS.map((item) => {
              /** 這一條過了沒 */
              const isPassed = check.passed.includes(item.value)
              return (
                <li
                  key={item.value}
                  className={clsx(
                    "recheckDemo-item",
                    isPassed && "recheckDemo-item--passed",
                    check.running.includes(item.value) &&
                      "recheckDemo-item--running",
                  )}
                >
                  <span className="recheckDemo-dot" />
                  <span className="recheckDemo-label">{item.label}</span>
                  <span className="recheckDemo-reason">
                    {isPassed ? "Passed" : item.reason}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default RecheckDemo
