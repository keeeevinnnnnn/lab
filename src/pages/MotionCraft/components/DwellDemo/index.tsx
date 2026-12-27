import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import {
  DWELL_FILL_KEYFRAMES,
  DWELL_FUSE_KEYFRAMES,
  DWELL_SLIDE_VARIANTS,
  DWELL_TOAST_VARIANTS,
} from "./animations"
import {
  DWELL_OPTIONS,
  DWELL_SLIDE_MS,
  DWELL_SLIDES,
  DWELL_TOAST_MS,
} from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useEffect, useRef, useState } from "react"

type DwellStageProps = {
  /** 重播了幾次 */
  replayKey: number
}

/** 輪播：圖卡 → 分段指示條 */
const Carousel = memo(({ replayKey }: DwellStageProps) => {
  /** 目前第幾張 */
  const [active, setActive] = useState(0)
  /** 整個輪播，用來判斷看不看得到 */
  const rootRef = useRef<HTMLDivElement>(null)
  /** 目前這一段的填充 */
  const fillRef = useRef<HTMLSpanElement>(null)
  /** 目前這一段的計時 */
  const timerRef = useRef<Animation>()
  /** 滑鼠或手指是不是停在上面 */
  const isHeldRef = useRef(false)
  /** 是不是在畫面內 */
  const isSeenRef = useRef(true)

  /** 有人停在上面或看不到 → 停住，否則接著走 */
  const syncTimer = useMemoizedFn(() => {
    if (isHeldRef.current || !isSeenRef.current) timerRef.current?.pause()
    else timerRef.current?.play()
  })

  // 重播 → 回到第一張
  useEffect(() => setActive(0), [replayKey])

  // 這一段開始計時 → 走完換下一張
  useEffect(() => {
    if (!fillRef.current) return
    const timer = fillRef.current.animate(DWELL_FILL_KEYFRAMES, {
      duration: DWELL_SLIDE_MS,
      easing: "linear",
      fill: "forwards",
    })
    timer.onfinish = () => setActive((prev) => (prev + 1) % DWELL_SLIDES.length)
    timerRef.current = timer
    if (isHeldRef.current || !isSeenRef.current) timer.pause()
    return () => timer.cancel()
  }, [active, replayKey])

  // 捲出畫面 → 停住，回來接著走
  useEffect(() => {
    if (!rootRef.current) return
    const observer = new IntersectionObserver(([entry]) => {
      isSeenRef.current = entry.isIntersecting
      syncTimer()
    })
    observer.observe(rootRef.current)
    return () => observer.disconnect()
  }, [syncTimer])

  /** 滑鼠或手指停在上面 */
  const handleHold = useMemoizedFn(() => {
    isHeldRef.current = true
    syncTimer()
  })

  /** 滑鼠或手指離開 */
  const handleRelease = useMemoizedFn(() => {
    isHeldRef.current = false
    syncTimer()
  })

  return (
    <div
      ref={rootRef}
      className="dwellDemo-carousel"
      onPointerEnter={handleHold}
      onPointerDown={handleHold}
      onPointerLeave={handleRelease}
      onPointerCancel={handleRelease}
    >
      {/* 圖卡 */}
      <div className="dwellDemo-slides">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={active}
            className={clsx("dwellDemo-slide", `dwellDemo-slide--${active}`)}
            variants={DWELL_SLIDE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
          >
            <span className="dwellDemo-slideTitle">
              {DWELL_SLIDES[active].title}
            </span>
            <span className="dwellDemo-slideSub">
              {DWELL_SLIDES[active].sub}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 分段指示條 */}
      <div className="dwellDemo-bars">
        {DWELL_SLIDES.map((slide) => (
          <MotionButton
            key={slide.value}
            className="dwellDemo-bar"
            onClick={() => setActive(slide.value)}
          >
            <span className="dwellDemo-barTrack">
              <span
                key={`${active}-${replayKey}`}
                ref={slide.value === active ? fillRef : undefined}
                className={clsx(
                  "dwellDemo-barFill",
                  slide.value < active && "dwellDemo-barFill--done",
                )}
              />
            </span>
          </MotionButton>
        ))}
      </div>
    </div>
  )
})

/** 提示：按鈕 → 會自己消失的提示 */
const Toast = memo(({ replayKey }: DwellStageProps) => {
  /** 第幾次出現，0 表示沒有提示 */
  const [shownKey, setShownKey] = useState(1)
  /** 引信線 */
  const fuseRef = useRef<HTMLSpanElement>(null)
  /** 提示的計時 */
  const timerRef = useRef<Animation>()

  // 重播 → 再出現一次
  useEffect(() => setShownKey((prev) => Math.abs(prev) + 1), [replayKey])

  // 提示出現 → 開始計時 → 走完關掉
  useEffect(() => {
    if (shownKey <= 0 || !fuseRef.current) return
    const timer = fuseRef.current.animate(DWELL_FUSE_KEYFRAMES, {
      duration: DWELL_TOAST_MS,
      easing: "linear",
      fill: "forwards",
    })
    timer.onfinish = () => setShownKey((prev) => -Math.abs(prev))
    timerRef.current = timer
    // 收起的途中線停在原地，不彈回滿寬
    return () => {
      timer.onfinish = null
      timer.pause()
    }
  }, [shownKey])

  /** 再出現一次 */
  const handleShow = useMemoizedFn(() =>
    setShownKey((prev) => Math.abs(prev) + 1),
  )
  /** 自己關掉 */
  const handleClose = useMemoizedFn(() =>
    setShownKey((prev) => -Math.abs(prev)),
  )
  /** 滑鼠或手指停在上面 */
  const handleHold = useMemoizedFn(() => timerRef.current?.pause())
  /** 滑鼠或手指離開 */
  const handleRelease = useMemoizedFn(() => timerRef.current?.play())

  return (
    <div className="dwellDemo-toastStage">
      <MotionButton className="dwellDemo-trigger" onClick={handleShow}>
        Copy link
      </MotionButton>

      <AnimatePresence>
        {shownKey > 0 && (
          <motion.div
            key={shownKey}
            className="dwellDemo-toast"
            variants={DWELL_TOAST_VARIANTS}
            initial="hidden"
            animate="shown"
            exit="hidden"
            onPointerEnter={handleHold}
            onPointerDown={handleHold}
            onPointerLeave={handleRelease}
            onPointerCancel={handleRelease}
          >
            <span className="dwellDemo-toastText">Link copied</span>
            <MotionButton
              className="dwellDemo-toastClose"
              onClick={handleClose}
            >
              Close
            </MotionButton>
            {/* 引信線 */}
            <span ref={fuseRef} className="dwellDemo-fuse" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})

/** 停留時間畫出來：輪播指示條與提示引信線兩種用法 */
const DwellDemo = memo(() => {
  /** 當前用法 */
  const { variant, changeVariant } = useDemoVariant(DWELL_OPTIONS, "carousel")
  /** 重播了幾次 */
  const [replayKey, setReplayKey] = useState(0)

  /** 當前用法的說明 */
  const note =
    DWELL_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  /** 重播 */
  const handleReplay = useMemoizedFn(() => setReplayKey((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.dwellDemo}
      title="停留時間畫出來"
      variant={variant}
      variantOptions={DWELL_OPTIONS}
      onVariantChange={changeVariant}
      desc="會自己換頁或自己消失的東西，把「還剩多久」畫成一條線：線走完才發生下一件事，有人停在上面就暫停。"
      note={note}
      onReplay={handleReplay}
    >
      <DemoCard.Col>
        {variant === "carousel" ? (
          <Carousel replayKey={replayKey} />
        ) : (
          <Toast replayKey={replayKey} />
        )}
      </DemoCard.Col>
    </DemoCard>
  )
})

export default DwellDemo
