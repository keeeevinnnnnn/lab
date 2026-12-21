import styles from "./index.module.scss"
import { memo, useEffect, useRef } from "react"

/** 游標追光：放進一個有定位的元素裡，滑鼠在那個元素上時柔光與邊框亮段跟著走 */
const Spotlight = memo(() => {
  /** 追光層 */
  const layerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    const host = layer?.parentElement
    if (!layer || !host) return
    // 滑鼠在外層元素上移動 → 記下相對左上角的位置
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      const rect = host.getBoundingClientRect()
      layer.style.setProperty("--spot-x", `${event.clientX - rect.left}px`)
      layer.style.setProperty("--spot-y", `${event.clientY - rect.top}px`)
      layer.style.opacity = "1"
    }
    const handleLeave = () => {
      layer.style.opacity = "0"
    }
    host.addEventListener("pointermove", handleMove)
    host.addEventListener("pointerleave", handleLeave)
    return () => {
      host.removeEventListener("pointermove", handleMove)
      host.removeEventListener("pointerleave", handleLeave)
    }
  }, [])

  return (
    <span ref={layerRef} className={styles.spotlight} aria-hidden>
      {/* 內光 */}
      <i className="spotlight-glow" />
      {/* 邊框光：只露出邊框那一圈 */}
      <span className="spotlight-edge">
        <i className="spotlight-glow spotlight-glow--edge" />
      </span>
    </span>
  )
})

export default Spotlight
