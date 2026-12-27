import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import {
  FLIP_SHADOW_KEYFRAMES,
  FLIP_SHADOW_TIMING,
  getFlipCoinKeyframes,
} from "./animations"
import { FLIP_SHADOW_OPTIONS } from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { memo, useEffect, useRef, useState } from "react"

/** 翻面的影子：有影子與沒有影子兩版 */
const FlipShadowDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(
    FLIP_SHADOW_OPTIONS,
    "shadow",
  )
  /** 翻了幾個半圈 */
  const [turn, setTurn] = useState(0)
  /** 硬幣 */
  const coinRef = useRef<HTMLSpanElement>(null)
  /** 影子 */
  const shadowRef = useRef<HTMLSpanElement>(null)

  // 每多翻半圈 → 硬幣與影子一起播
  useEffect(() => {
    if (!turn) return
    coinRef.current?.animate(getFlipCoinKeyframes(turn), FLIP_SHADOW_TIMING)
    shadowRef.current?.animate(FLIP_SHADOW_KEYFRAMES, FLIP_SHADOW_TIMING)
  }, [turn])

  /** 當前版本的說明 */
  const note =
    FLIP_SHADOW_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  /** 翻半圈 */
  const handleFlip = useMemoizedFn(() => setTurn((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.flipShadowDemo}
      title="翻面的影子"
      variant={variant}
      variantOptions={FLIP_SHADOW_OPTIONS}
      onVariantChange={changeVariant}
      desc="東西翻面時，底下放一層不跟著翻的影子：翻到側面朝前時影子縮到最窄，翻正時回到原本的寬度，看起來像離地翻了一圈。"
      note={note}
      controls={[{ label: "翻面", onClick: handleFlip }]}
    >
      <DemoCard.Col>
        <div className="flipShadowDemo-stage">
          <MotionButton className="flipShadowDemo-btn" onClick={handleFlip}>
            {/* 硬幣：正面 → 背面 */}
            <span ref={coinRef} className="flipShadowDemo-coin">
              <span className="flipShadowDemo-face">₱</span>
              <span className="flipShadowDemo-face flipShadowDemo-face--back">
                P
              </span>
            </span>
          </MotionButton>
          {variant === "shadow" && (
            <span ref={shadowRef} className="flipShadowDemo-shadow" />
          )}
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default FlipShadowDemo
