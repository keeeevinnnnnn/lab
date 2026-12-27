import { COMPARE_SEGMENT_TAP } from "../../animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { type CSSProperties, memo } from "react"

type SegmentProps = {
  /** 可以選的 */
  options: { value: string; label: string }[]
  /** 目前選的 */
  value: string
  /** 選了另一個 */
  onChange: (value: string) => void
}

/** 分段切換 */
const Segment = memo(({ options, value, onChange }: SegmentProps) => {
  /** 選中底的位置 */
  const cssVars = {
    "--seg-count": options.length,
    "--seg-index": Math.max(
      options.findIndex((option) => option.value === value),
      0,
    ),
  } as CSSProperties

  return (
    <div className={styles.segment} style={cssVars}>
      {/* 選中底 */}
      <span className="segment-marker" />
      {options.map((option) => (
        <MotionButton
          key={option.value}
          className={clsx(
            "segment-item",
            option.value === value && "segment-item--active",
          )}
          whileTap={COMPARE_SEGMENT_TAP}
          onClick={() => onChange(option.value)}
        >
          <span className="segment-label" data-label={option.label}>
            {option.label}
          </span>
        </MotionButton>
      ))}
    </div>
  )
})

export default Segment
