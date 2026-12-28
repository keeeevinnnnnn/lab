import { useRef } from "react"

/**
 * PC 端鼠標拖拽水平滾動
 */
export const usePcDragScroll = <T extends HTMLElement>() => {
  const ref = useRef<T>(null)
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0 })

  const onMouseDown = (e: React.MouseEvent) => {
    if (!ref.current) return
    dragState.current = {
      isDown: true,
      startX: e.pageX,
      scrollLeft: ref.current.scrollLeft,
    }
    ref.current.style.cursor = "grabbing"
  }

  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.isDown || !ref.current) return
    e.preventDefault()
    ref.current.scrollLeft =
      dragState.current.scrollLeft - (e.pageX - dragState.current.startX)
  }

  const onMouseUp = () => {
    dragState.current.isDown = false
    if (ref.current) ref.current.style.cursor = ""
  }

  return {
    ref,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onMouseLeave: onMouseUp,
  }
}
