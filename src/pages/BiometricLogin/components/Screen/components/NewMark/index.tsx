import {
  SPEC_SCREEN_MARK_FRAME,
  SPEC_SCREEN_MARK_TEXT,
} from "@/components/SpecPage/animations"
import { useEventListener } from "ahooks"
import { motion } from "framer-motion"
import { memo, useLayoutEffect, useState, type RefObject } from "react"

type NewMarkProps = {
  /** 整個示意畫面，標示相對它定位 */
  boxRef: RefObject<HTMLDivElement | null>
  /** 目前是哪一張畫面，換了就重新量 */
  sceneId: string
}

/** 本期新增的標示：一個框圈住新增的那幾列，比手機寬一點，右邊接一塊標籤 */
const NewMark = memo(({ boxRef, sceneId }: NewMarkProps) => {
  /** 新增的那幾列在哪、手機多寬、一共幾列 */
  const [span, setSpan] = useState<{
    top: number
    left: number
    width: number
    height: number
    count: number
  } | null>(null)

  /** 量新增的那幾列與手機的位置 */
  const measure = () => {
    const box = boxRef.current
    const phone = box?.querySelector(".specScreen-phone")
    const rows = Array.from(box?.querySelectorAll("[data-new]") ?? [])
    const first = rows[0]
    const last = rows[rows.length - 1]
    if (!box || !phone || !first || !last) return setSpan(null)
    const origin = box.getBoundingClientRect()
    const frame = phone.getBoundingClientRect()
    const top = first.getBoundingClientRect().top - origin.top
    const bottom = last.getBoundingClientRect().bottom - origin.top
    setSpan({
      top,
      left: frame.left - origin.left,
      width: frame.width,
      height: bottom - top,
      count: rows.length,
    })
  }

  // 畫面換了 → 重新量
  useLayoutEffect(measure, [boxRef, sceneId])

  // 視窗大小變了手機會跟著放大縮小
  useEventListener("resize", measure)

  if (!span) return null

  return (
    <div
      key={sceneId}
      className="specScreen-newMark"
      style={{
        top: span.top,
        left: span.left,
        width: span.width,
        height: span.height,
      }}
    >
      <motion.i className="specScreen-newFrame" {...SPEC_SCREEN_MARK_FRAME} />
      <motion.span className="specScreen-newText" {...SPEC_SCREEN_MARK_TEXT}>
        本期新增 {span.count} 項
      </motion.span>
    </div>
  )
})

NewMark.displayName = "NewMark"

export default NewMark
