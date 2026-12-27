import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import { getSwapPulseFaceKeyframes, SWAP_PULSE_SCALES } from "./animations"
import { SWAP_PULSE_OPTIONS } from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { memo, useEffect, useRef, useState } from "react"

/** 縮到最小時換面：兩種時長 */
const SwapPulseDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(
    SWAP_PULSE_OPTIONS,
    "origin",
  )
  /** 按了幾次，單數是已收藏 */
  const [count, setCount] = useState(0)
  /** 圖示 */
  const iconRef = useRef<HTMLSpanElement>(null)
  /** 還沒收藏的那一面 */
  const offRef = useRef<HTMLSpanElement>(null)
  /** 已收藏的那一面 */
  const onRef = useRef<HTMLSpanElement>(null)

  /** 是不是已收藏 */
  const isOn = count % 2 === 1

  // 每按一次 → 圖示縮放，兩面在縮到最小時互換
  useEffect(() => {
    if (!count) return
    const { duration, keyframes } = SWAP_PULSE_SCALES[variant]
    /** 兩面的換圖跟縮放用同一段時間 */
    const timing: KeyframeAnimationOptions = { duration, fill: "forwards" }
    iconRef.current?.animate(keyframes, { duration })
    offRef.current?.animate(getSwapPulseFaceKeyframes(!isOn), timing)
    onRef.current?.animate(getSwapPulseFaceKeyframes(isOn), timing)
    // 換版本不重播，只有按了才播
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [count])

  /** 當前版本的說明 */
  const note =
    SWAP_PULSE_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  /** 收藏或取消 */
  const handleToggle = useMemoizedFn(() => setCount((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.swapPulseDemo}
      title="縮到最小時換面"
      variant={variant}
      variantOptions={SWAP_PULSE_OPTIONS}
      onVariantChange={changeVariant}
      desc="按下去要換圖示的按鈕（收藏、按讚、訂閱），圖示先縮小，縮到最小的那一刻換成另一個，再彈回原本大小。換圖藏在最小的瞬間，不用翻面也不用淡入淡出。"
      note={note}
      controls={[{ label: isOn ? "取消收藏" : "收藏", onClick: handleToggle }]}
    >
      <DemoCard.Col>
        <div className="swapPulseDemo-stage">
          <MotionButton className="swapPulseDemo-btn" onClick={handleToggle}>
            {/* 圖示：還沒收藏 → 已收藏 */}
            <span ref={iconRef} className="swapPulseDemo-icon">
              <span ref={offRef} className="swapPulseDemo-face">
                ♡
              </span>
              <span
                ref={onRef}
                className="swapPulseDemo-face swapPulseDemo-face--on"
              >
                ♥
              </span>
            </span>
            <span className="swapPulseDemo-label">Favorite</span>
          </MotionButton>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default SwapPulseDemo
