import DemoCard from "../DemoCard"
import { HOLD_BACK_MS, HOLD_FILL_KEYFRAMES, HOLD_MS } from "./animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, type MouseEvent, useEffect, useRef, useState } from "react"

/** 按住才確認：按住填滿才送出，中途放手退回 */
const HoldDemo = memo(() => {
  /** 是不是已經確認 */
  const [isDone, setIsDone] = useState(false)
  /** 重播了幾次 */
  const [replayKey, setReplayKey] = useState(0)
  /** 填充 */
  const fillRef = useRef<HTMLSpanElement>(null)
  /** 填充的進度 */
  const timerRef = useRef<Animation>()

  // 準備好填充，先停在起點
  useEffect(() => {
    if (!fillRef.current) return
    const timer = fillRef.current.animate(HOLD_FILL_KEYFRAMES, {
      duration: HOLD_MS,
      easing: "linear",
      fill: "both",
    })
    timer.pause()
    // 往前播到底才算確認，倒著播回起點不算
    timer.onfinish = () => {
      if (timer.playbackRate > 0) setIsDone(true)
    }
    timerRef.current = timer
    return () => timer.cancel()
  }, [replayKey])

  /** 按下 → 開始填 */
  const handlePress = useMemoizedFn(() => {
    if (isDone || !timerRef.current) return
    timerRef.current.playbackRate = 1
    timerRef.current.play()
  })

  /** 放手或移開 → 還沒填滿就退回 */
  const handleRelease = useMemoizedFn(() => {
    if (isDone || !timerRef.current) return
    // 才剛按下、還沒開始填 → 直接停回起點
    if (!timerRef.current.currentTime) {
      timerRef.current.pause()
      timerRef.current.currentTime = 0
      return
    }
    timerRef.current.playbackRate = -HOLD_MS / HOLD_BACK_MS
    timerRef.current.play()
  })

  /** 長按不跳出系統選單 */
  const handleContextMenu = useMemoizedFn((e: MouseEvent) => e.preventDefault())

  /** 重來一次 */
  const handleReplay = useMemoizedFn(() => {
    setIsDone(false)
    setReplayKey((prev) => prev + 1)
  })

  return (
    <DemoCard
      className={styles.holdDemo}
      title="按住才確認"
      desc="做了就不能反悔的操作，不另外跳確認彈窗，改成按住按鈕一小段時間：按鈕裡的底色等速填滿才送出，中途放手就退回去。"
      note="按住填滿才算數，放手就退回"
      onReplay={handleReplay}
    >
      <DemoCard.Col>
        <div className="holdDemo-stage">
          <div
            className="holdDemo-press"
            onPointerDown={handlePress}
            onPointerUp={handleRelease}
            onPointerLeave={handleRelease}
            onPointerCancel={handleRelease}
            onContextMenu={handleContextMenu}
          >
            <MotionButton
              className={clsx("holdDemo-btn", isDone && "holdDemo-btn--done")}
            >
              <span ref={fillRef} className="holdDemo-fill" />
              <span className="holdDemo-label">
                {isDone ? "Claimed" : "Hold to Claim ₱500"}
              </span>
            </MotionButton>
          </div>
          <span className="holdDemo-hint">
            {isDone ? "Reward claimed" : "Press and hold for 2 seconds"}
          </span>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default HoldDemo
