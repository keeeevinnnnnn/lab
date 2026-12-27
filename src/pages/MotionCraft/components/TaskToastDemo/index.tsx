import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import {
  TASK_TOAST_ACTION_ENTER,
  TASK_TOAST_ENTER,
  TASK_TOAST_LIFE_KEYFRAMES,
  TASK_TOAST_STAY_MS,
  TASK_TOAST_TEXT_SWAP,
} from "./animations"
import {
  TASK_TOAST_OPTIONS,
  TASK_TOAST_TEXT,
  TASK_TOAST_WORK_MS,
  type TaskToastState,
} from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useEffect, useRef, useState } from "react"

/** 同一則提示走完過程：同一則走完與結果另開一則兩版 */
const TaskToastDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(TASK_TOAST_OPTIONS, "one")
  /** 畫面上的那一則提示，沒有是 null */
  const [toast, setToast] = useState<TaskToastState | null>(null)
  /** 發過幾則 */
  const countRef = useRef(0)
  /** 倒數細條 */
  const lifeRef = useRef<HTMLSpanElement>(null)
  /** 倒數的進度 */
  const timerRef = useRef<Animation>()

  /** 這一則會不會自己收掉：失敗的只有對照版才會 */
  const isLeaving =
    toast?.status === "success" ||
    (toast?.status === "error" && variant === "split")

  // 假請求回來 → 換成結果；對照版另開一則
  useTimeout(
    () =>
      setToast((prev) => {
        if (!prev) return prev
        if (variant === "split") countRef.current += 1
        return {
          ...prev,
          id: countRef.current,
          status: prev.willFail ? "error" : "success",
        }
      }),
    toast?.status === "loading" ? TASK_TOAST_WORK_MS : undefined,
  )

  // 會自己收掉的提示 → 細條開始倒數，縮完就收
  useEffect(() => {
    if (!isLeaving || !lifeRef.current) return
    const timer = lifeRef.current.animate(TASK_TOAST_LIFE_KEYFRAMES, {
      duration: TASK_TOAST_STAY_MS,
      easing: "linear",
      fill: "forwards",
    })
    timer.onfinish = () => setToast(null)
    timerRef.current = timer
    return () => {
      timer.onfinish = null
      timer.pause()
    }
  }, [isLeaving, toast?.id])

  /** 當前版本的說明 */
  const note =
    TASK_TOAST_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  /** 送出一次領取，上一則還在處理就不理 */
  const startClaim = useMemoizedFn((willFail: boolean) => {
    if (toast?.status === "loading") return
    countRef.current += 1
    setToast({ id: countRef.current, status: "loading", willFail })
  })

  /** 領取，這一次會成功 */
  const handleClaim = useMemoizedFn(() => startClaim(false))
  /** 領取，這一次會失敗 */
  const handleClaimFail = useMemoizedFn(() => startClaim(true))

  /** 重試：同一則回到處理中，這一次會成功 */
  const handleRetry = useMemoizedFn(() =>
    setToast((prev) =>
      prev ? { ...prev, status: "loading", willFail: false } : prev,
    ),
  )

  /** 滑鼠移上去 → 倒數停住 */
  const handleEnter = useMemoizedFn(() => timerRef.current?.pause())
  /** 滑鼠移開 → 倒數接著走 */
  const handleLeave = useMemoizedFn(() => {
    if (isLeaving) timerRef.current?.play()
  })

  /** 把提示收掉 */
  const handleReplay = useMemoizedFn(() => setToast(null))

  return (
    <DemoCard
      className={styles.taskToastDemo}
      title="同一則提示走完過程"
      variant={variant}
      variantOptions={TASK_TOAST_OPTIONS}
      onVariantChange={changeVariant}
      desc="按下領取之後，同一則提示從「處理中」變成成功或失敗，不另外跳一則。成功的停五秒自己收掉；失敗的不會自己消失，留著讓人按重試。"
      note={note}
      onReplay={handleReplay}
    >
      <DemoCard.Col>
        <div className="taskToastDemo-stage">
          {/* 兩顆領取鈕 */}
          <div className="taskToastDemo-actions">
            <MotionButton className="taskToastDemo-btn" onClick={handleClaim}>
              Claim ₱500
            </MotionButton>
            <MotionButton
              className="taskToastDemo-btn taskToastDemo-btn--ghost"
              onClick={handleClaimFail}
            >
              Claim (will fail)
            </MotionButton>
          </div>

          {/* 提示：圖示 → 標題與說明 → 重試鈕 → 倒數細條 */}
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                className={clsx(
                  "taskToastDemo-toast",
                  `taskToastDemo-toast--${toast.status}`,
                )}
                {...TASK_TOAST_ENTER}
                onPointerEnter={handleEnter}
                onPointerLeave={handleLeave}
              >
                <span className="taskToastDemo-icon" />
                <div className="taskToastDemo-text">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div key={toast.status} {...TASK_TOAST_TEXT_SWAP}>
                      <p className="taskToastDemo-title">
                        {TASK_TOAST_TEXT[toast.status].title}
                      </p>
                      <p className="taskToastDemo-sub">
                        {TASK_TOAST_TEXT[toast.status].sub}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <AnimatePresence>
                  {toast.status === "error" && (
                    <motion.div key="retry" {...TASK_TOAST_ACTION_ENTER}>
                      <MotionButton
                        className="taskToastDemo-retry"
                        onClick={handleRetry}
                      >
                        Retry
                      </MotionButton>
                    </motion.div>
                  )}
                </AnimatePresence>
                <span ref={lifeRef} className="taskToastDemo-life" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default TaskToastDemo
