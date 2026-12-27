import useDemoVariant from "../../hooks/useDemoVariant"
import type { SpotPressVariant } from "../../types"
import DemoCard from "../DemoCard"
import { SPOT_PRESS_CARDS, SPOT_PRESS_OPTIONS } from "./constants"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, type PointerEvent, useState } from "react"

type SpotCardProps = {
  /** 當前版本 */
  variant: SpotPressVariant
  /** 第幾張，決定底色 */
  value: number
  /** 標題 */
  title: string
  /** 副標 */
  sub: string
}

/** 一張追光卡：底 → 光團 → 文字 */
const SpotCard = memo(({ variant, value, title, sub }: SpotCardProps) => {
  /** 是不是按著 */
  const [isPressed, setIsPressed] = useState(false)

  /** 滑鼠在卡上移動 → 光團跟過去 */
  const handleMove = useMemoizedFn((e: PointerEvent<HTMLDivElement>) => {
    const card = e.currentTarget
    const rect = card.getBoundingClientRect()
    /** 展示區被放大了幾倍 */
    const zoom = rect.width / card.offsetWidth || 1
    card.style.setProperty("--spot-x", `${(e.clientX - rect.left) / zoom}px`)
    card.style.setProperty("--spot-y", `${(e.clientY - rect.top) / zoom}px`)
  })

  /** 按下 */
  const handleDown = useMemoizedFn(() => setIsPressed(variant === "press"))
  /** 放開或移開 */
  const handleUp = useMemoizedFn(() => setIsPressed(false))

  return (
    <div
      className={clsx(
        "spotPressDemo-card",
        `spotPressDemo-card--${value}`,
        isPressed && "spotPressDemo-card--pressed",
      )}
      onPointerMove={handleMove}
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerLeave={handleUp}
      onPointerCancel={handleUp}
    >
      {/* 光團：外層跟著滑鼠，內層管大小與亮度 */}
      <span className="spotPressDemo-spot">
        <span className="spotPressDemo-glow" />
      </span>
      <span className="spotPressDemo-title">{title}</span>
      <span className="spotPressDemo-sub">{sub}</span>
    </div>
  )
})

/** 追光卡按下回饋：按下會亮與沒有反應兩版 */
const SpotPressDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(SPOT_PRESS_OPTIONS, "press")

  /** 當前版本的說明 */
  const note =
    SPOT_PRESS_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  return (
    <DemoCard
      className={styles.spotPressDemo}
      title="追光卡按下回饋"
      variant={variant}
      variantOptions={SPOT_PRESS_OPTIONS}
      onVariantChange={changeVariant}
      desc="卡片上有一團跟著滑鼠走的光時，按下去讓這團光脹大兩成並變亮，放開再退回；按下要快、退回要慢。用滑鼠移到卡片上再按住看。"
      note={note}
    >
      <DemoCard.Col>
        <div className="spotPressDemo-cards">
          {SPOT_PRESS_CARDS.map((card) => (
            <SpotCard key={card.value} variant={variant} {...card} />
          ))}
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default SpotPressDemo
