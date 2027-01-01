import { useMemoizedFn } from "ahooks"
import { useEffect, useRef } from "react"

/**
 * 寬表右邊還有欄位沒露出來時，在那張圖的外框記下 data-more，抬頭與右緣照著寫出來。
 *
 * ref → 掛在一節的最外層，寬度變了就重量
 * markMore → 左右捲的時候也要重量
 */
const useBoardMore = () => {
  /** 一節的最外層 */
  const ref = useRef<HTMLDivElement>(null)

  /** 量每一張寬表右邊還有沒有欄位 */
  const markMore = useMemoizedFn(() => {
    ref.current?.querySelectorAll<HTMLElement>("[data-frame]").forEach((el) => {
      const scroll = el.querySelector(".screenShot-scroll")
      const shot = scroll?.closest(".board-shot")
      if (!scroll || !shot) return
      const { right, top } = scroll.getBoundingClientRect()
      const hasMore = [...scroll.querySelectorAll("tr:first-child > th")].some(
        (cell) => cell.getBoundingClientRect().right > right + 2,
      )
      el.toggleAttribute("data-more", hasMore)
      el.style.setProperty(
        "--fade-top",
        `${top - shot.getBoundingClientRect().top}px`,
      )
    })
  })

  // 一節的寬度或高度變了 → 重量
  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(markMore)
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [markMore])

  return { ref, markMore }
}

export default useBoardMore
