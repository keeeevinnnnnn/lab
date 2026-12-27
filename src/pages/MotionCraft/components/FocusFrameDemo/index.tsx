import useDemoVariant from "../../hooks/useDemoVariant"
import type { FocusFrameVariant } from "../../types"
import DemoCard from "../DemoCard"
import { FOCUS_FRAME_MOVE } from "./animations"
import {
  FOCUS_FRAME_CORNERS,
  FOCUS_FRAME_OPTIONS,
  FOCUS_FRAME_PARTS,
  FOCUS_FRAME_SCROLL_WAIT_MS,
} from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useMount, useUnmount } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { type CSSProperties, memo, useRef, useState } from "react"

/** 框住的範圍，相對於假頁面的內容 */
type FrameBox = { top: number; left: number; width: number; height: number }

type PhoneProps = {
  /** 當前做法 */
  variant: FocusFrameVariant
}

/** 假頁面：區塊名稱列 → 可捲動的頁面與取景框 */
const Phone = memo(({ variant }: PhoneProps) => {
  /** 點了哪一塊 */
  const [picked, setPicked] = useState(0)
  /** 框住的範圍，還沒量到是 null */
  const [box, setBox] = useState<FrameBox | null>(null)
  /** 捲動容器 */
  const scrollRef = useRef<HTMLDivElement>(null)
  /** 每個區塊的元素 */
  const partListRef = useRef<(HTMLDivElement | null)[]>([])
  /** 等捲動停下來的保底計時 */
  const waitRef = useRef<number>()

  useMount(() => frame(0))

  useUnmount(() => window.clearTimeout(waitRef.current))

  /** 把框移到某一塊 */
  const frame = useMemoizedFn((value: number) => {
    const part = partListRef.current[value]
    if (!part) return
    setBox({
      top: part.offsetTop,
      left: part.offsetLeft,
      width: part.offsetWidth,
      height: part.offsetHeight,
    })
  })

  /** 點區塊名稱 → 把那一塊捲到中間 → 框移過去 */
  const handlePick = useMemoizedFn((value: number) => {
    const scroller = scrollRef.current
    const part = partListRef.current[value]
    if (!scroller || !part) return
    setPicked(value)
    window.clearTimeout(waitRef.current)

    /** 那一塊置中時的捲動位置 */
    const top = Math.max(
      0,
      Math.min(
        part.offsetTop - (scroller.clientHeight - part.offsetHeight) / 2,
        scroller.scrollHeight - scroller.clientHeight,
      ),
    )
    /** 需不需要捲 */
    const isScrolling = Math.abs(top - scroller.scrollTop) > 1
    scroller.scrollTo({ top, behavior: "smooth" })

    if (variant === "together" || !isScrolling) return frame(value)

    /** 捲動停下來 */
    const handleSettled = () => {
      window.clearTimeout(waitRef.current)
      scroller.removeEventListener("scrollend", handleSettled)
      frame(value)
    }
    scroller.addEventListener("scrollend", handleSettled, { once: true })
    waitRef.current = window.setTimeout(
      handleSettled,
      FOCUS_FRAME_SCROLL_WAIT_MS,
    )
  })

  return (
    <div className="focusFrameDemo-layout">
      {/* 區塊名稱列 */}
      <div className="focusFrameDemo-rows">
        {FOCUS_FRAME_PARTS.map((part) => (
          <MotionButton
            key={part.value}
            className={clsx(
              "focusFrameDemo-row",
              part.value === picked && "focusFrameDemo-row--active",
            )}
            onClick={() => handlePick(part.value)}
          >
            {part.label}
          </MotionButton>
        ))}
      </div>

      {/* 假頁面 */}
      <div ref={scrollRef} className="focusFrameDemo-phone">
        <div className="focusFrameDemo-page">
          {FOCUS_FRAME_PARTS.map((part) => (
            <div
              key={part.value}
              ref={(el) => (partListRef.current[part.value] = el)}
              className="focusFrameDemo-part"
              style={{ "--part-height": part.height } as CSSProperties}
            >
              <span className="focusFrameDemo-partLabel">{part.label}</span>
            </div>
          ))}

          {/* 取景框的四個角 */}
          {box &&
            FOCUS_FRAME_CORNERS.map((corner) => (
              <motion.span
                key={corner.value}
                className={clsx(
                  "focusFrameDemo-corner",
                  `focusFrameDemo-corner--${corner.value}`,
                )}
                initial={false}
                animate={{
                  x: box.left + (corner.isRight ? box.width : 0),
                  y: box.top + (corner.isBottom ? box.height : 0),
                }}
                transition={FOCUS_FRAME_MOVE}
              />
            ))}
        </div>
      </div>
    </div>
  )
})

/** 取景框在目標之間滑：跟捲動的先後兩種做法 */
const FocusFrameDemo = memo(() => {
  /** 當前做法 */
  const { variant, changeVariant } = useDemoVariant(
    FOCUS_FRAME_OPTIONS,
    "after",
  )

  /** 當前做法的說明 */
  const note =
    FOCUS_FRAME_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  return (
    <DemoCard
      className={styles.focusFrameDemo}
      title="取景框在目標之間滑"
      variant={variant}
      variantOptions={FOCUS_FRAME_OPTIONS}
      onVariantChange={changeVariant}
      desc="標出「現在講的是哪一塊」的框不要每次重新出現，從上一塊滑到下一塊，大小跟著變。目標不在畫面內時，A 先把它捲進來框才動；B 是兩個一起動的對照。"
      note={note}
    >
      <DemoCard.Col>
        <Phone key={variant} variant={variant} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default FocusFrameDemo
