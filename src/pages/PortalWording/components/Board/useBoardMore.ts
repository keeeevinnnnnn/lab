import { useMemoizedFn } from "ahooks"
import { useEffect, useLayoutEffect, useRef } from "react"

/** 篩選列的每一格，左右位置由左到右 */
const getFilterItems = (row: HTMLElement) => [
  ...row.querySelectorAll<HTMLElement>(":scope > [data-filter]"),
]

/**
 * 量一節的圖，量到的直接寫在畫面上。
 *
 * 一、寬表右邊還有欄位沒露出來：在那張圖的外框記下 data-more，抬頭與右緣照著寫出來
 * 二、上下兩張的篩選列：改完的樣子跟上面那張在同一格換行
 *
 * lang → 看哪一種語言，換了字的長度就變了
 * ref → 掛在一節的最外層，寬度變了就重量
 * markMore → 左右捲的時候也要重量
 */
const useBoardMore = (lang: number) => {
  /** 一節的最外層 */
  const ref = useRef<HTMLDivElement>(null)

  /** 量每一張寬表右邊還有沒有欄位 */
  const markMore = useMemoizedFn(() => {
    ref.current?.querySelectorAll<HTMLElement>("[data-frame]").forEach((el) => {
      const scroll = el.querySelector(".screenShot-scroll")
      const shot = scroll?.closest(".board-shot")
      if (!scroll || !shot) return
      const { top } = scroll.getBoundingClientRect()
      /** 右邊還剩多少沒露出來 */
      const rest = scroll.scrollWidth - scroll.clientWidth - scroll.scrollLeft
      el.toggleAttribute("data-more", rest > 2)
      // 整頁等比放大時，畫面上量到的距離要除回來
      const fadeTop =
        (top - shot.getBoundingClientRect().top) / shot.currentCSSZoom
      el.style.setProperty("--fade-top", `${fadeTop}px`)
    })
  })

  /** 上面那張在哪一格換行，改完的樣子就把前一格的右邊撐滿，跟著換行 */
  const alignRows = useMemoizedFn(() => {
    const [top, below] =
      ref.current?.querySelectorAll<HTMLElement>(".screenShot-filters") ?? []
    if (!top || !below) return
    const tops = getFilterItems(top)
    const items = getFilterItems(below)
    const order = tops.map((el) => el.dataset.filter)

    items.forEach((el) => el.style.removeProperty("margin-right"))
    tops.forEach((el, i) => {
      const prev = tops[i - 1]
      // 沒有換行
      if (
        !prev ||
        el.getBoundingClientRect().left > prev.getBoundingClientRect().left
      )
        return
      const first = items.findIndex(
        (item) => order.indexOf(item.dataset.filter) >= i,
      )
      const last = items[first - 1]
      if (!last) return
      const gap =
        (below.getBoundingClientRect().right -
          last.getBoundingClientRect().right) /
        last.currentCSSZoom
      last.style.marginRight = `${Math.max(0, gap - 1)}px`
    })
  })

  // 換語言 → 改完的樣子的篩選列重排
  useLayoutEffect(alignRows, [lang, alignRows])

  // 一節的大小、篩選列的字或表格的寬度變了 → 重量
  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(() => {
      alignRows()
      markMore()
    })
    observer.observe(ref.current)
    ref.current
      .querySelectorAll(".screenShot-filters > *, .screenShot-scroll table")
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [markMore, alignRows])

  return { ref, markMore }
}

export default useBoardMore
