import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import {
  SLIDE_CONFIRM_BACK,
  SLIDE_CONFIRM_LAND,
  SLIDE_CONFIRM_REWIND,
} from "./animations"
import {
  isSlideConfirmed,
  SLIDE_CONFIRM_FLOOR_MS,
  SLIDE_CONFIRM_OPTIONS,
  SLIDE_CONFIRM_RESET_MS,
  SLIDE_CONFIRM_TEXT,
  SLIDE_CONFIRM_WORK_MS,
  type SlideConfirmPhase,
  waitSlideConfirm,
} from "./constants"
import styles from "./index.module.scss"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { animate, motion, useMotionValue, useTransform } from "framer-motion"
import { memo, type PointerEvent, useRef, useState } from "react"

/** 滑到底才確認：回來就完成與至少等 0.8 秒兩版 */
const SlideConfirmDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(
    SLIDE_CONFIRM_OPTIONS,
    "pass",
  )
  /** 目前的階段 */
  const [phase, setPhase] = useState<SlideConfirmPhase>("idle")
  /** 下一次會不會失敗 */
  const [isFailNext, setIsFailNext] = useState(false)
  /** 軌道 */
  const trackRef = useRef<HTMLDivElement>(null)
  /** 拖曳中的資料：按下的位置、放大倍率、能拖多遠；沒在拖是 null */
  const dragRef = useRef<{ startX: number; zoom: number; max: number } | null>(
    null,
  )
  /** 第幾次確認，重來之後舊的結果回來就不理 */
  const runRef = useRef(0)
  /** 把手的位置 */
  const x = useMotionValue(0)
  /** 填色的比例 */
  const fill = useTransform(x, (value) => {
    const max = dragRef.current?.max ?? 0
    return max ? value / max : 0
  })

  // 完成後過一陣子自己復位
  useTimeout(
    () => {
      animate(x, 0, SLIDE_CONFIRM_REWIND)
      setPhase("idle")
    },
    phase === "done" ? SLIDE_CONFIRM_RESET_MS : undefined,
  )

  /** 當前版本的說明 */
  const note =
    SLIDE_CONFIRM_OPTIONS.find((option) => option.value === variant)?.note ?? ""
  /** 能不能拖 */
  const isLocked = phase === "working" || phase === "done"

  /** 把手彈回起點 */
  const settleBack = useMemoizedFn((velocity: number) =>
    animate(x, 0, { ...SLIDE_CONFIRM_BACK, velocity }),
  )

  /** 確認：放手當下就送出，結果回來且把手到位才算完成 */
  const commit = useMemoizedFn(async (max: number) => {
    runRef.current += 1
    const run = runRef.current
    const willFail = isFailNext
    setPhase("working")
    try {
      await Promise.all([
        waitSlideConfirm(SLIDE_CONFIRM_WORK_MS).then(() => {
          if (willFail) throw new Error("failed")
        }),
        animate(x, max, SLIDE_CONFIRM_LAND),
        variant === "floor" && waitSlideConfirm(SLIDE_CONFIRM_FLOOR_MS),
      ])
      if (run === runRef.current) setPhase("done")
    } catch {
      if (run !== runRef.current) return
      setPhase("failed")
      setIsFailNext(false)
      settleBack(0)
    }
  })

  /** 按下把手 → 記下起點 */
  const handleDown = useMemoizedFn((e: PointerEvent<HTMLSpanElement>) => {
    const track = trackRef.current
    if (isLocked || !track) return
    e.currentTarget.setPointerCapture(e.pointerId)
    x.stop()
    /** 展示區被放大了幾倍 */
    const zoom = track.getBoundingClientRect().width / track.offsetWidth || 1
    dragRef.current = {
      startX: e.clientX - x.get() * zoom,
      zoom,
      max: track.clientWidth - e.currentTarget.offsetWidth,
    }
    setPhase("idle")
  })

  /** 拖動 → 把手跟著走，不超出軌道 */
  const handleMove = useMemoizedFn((e: PointerEvent<HTMLSpanElement>) => {
    const drag = dragRef.current
    if (!drag || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const next = (e.clientX - drag.startX) / drag.zoom
    x.set(Math.min(Math.max(next, 0), drag.max))
  })

  /** 放手 → 過門檻就確認，沒過就彈回 */
  const handleUp = useMemoizedFn((e: PointerEvent<HTMLSpanElement>) => {
    const drag = dragRef.current
    if (!drag || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    e.currentTarget.releasePointerCapture(e.pointerId)
    const velocity = x.getVelocity()
    if (isSlideConfirmed(x.get() / drag.max, velocity)) return commit(drag.max)
    settleBack(velocity)
  })

  /** 手勢被系統拿走 → 一律彈回 */
  const handleCancel = useMemoizedFn(() => {
    if (!isLocked) settleBack(0)
  })

  /** 切換下一次會不會失敗 */
  const handleFailToggle = useMemoizedFn(() => setIsFailNext((prev) => !prev))

  /** 回到還沒滑的樣子 */
  const handleReplay = useMemoizedFn(() => {
    runRef.current += 1
    x.stop()
    x.set(0)
    setPhase("idle")
  })

  return (
    <DemoCard
      className={styles.slideConfirmDemo}
      title="滑到底才確認"
      variant={variant}
      variantOptions={SLIDE_CONFIRM_OPTIONS}
      onVariantChange={changeVariant}
      desc="不能反悔的操作，要把把手拖到底放手才送出；半路放手就彈回去。放手那一刻就送出，「完成」要等結果回來而且把手到位才換；失敗的話把手彈回起點，可以再滑一次。"
      note={note}
      onReplay={handleReplay}
      controls={[
        {
          label: "下一次會失敗",
          isActive: isFailNext,
          onClick: handleFailToggle,
        },
      ]}
    >
      <DemoCard.Col>
        <div className="slideConfirmDemo-stage">
          <p className="slideConfirmDemo-amount">Redeem 2,000 points</p>

          {/* 軌道：填色 → 字 → 把手 */}
          <div
            ref={trackRef}
            className={clsx(
              "slideConfirmDemo-track",
              `slideConfirmDemo-track--${phase}`,
            )}
          >
            <motion.span
              className="slideConfirmDemo-fill"
              style={{ scaleX: fill }}
            />
            <span className="slideConfirmDemo-label">
              {SLIDE_CONFIRM_TEXT[phase]}
            </span>
            <motion.span
              className="slideConfirmDemo-handle"
              style={{ x }}
              onPointerDown={handleDown}
              onPointerMove={handleMove}
              onPointerUp={handleUp}
              onPointerCancel={handleCancel}
            />
          </div>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default SlideConfirmDemo
