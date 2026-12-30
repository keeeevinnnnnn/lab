import { SPEC_CHAPTER_LAND_GAP, SPEC_JUMP_DIRECT_FROM } from "./constants"
import type { SpecSection } from "./types"
import { useMemoizedFn } from "ahooks"
import { useEffect, useRef, useState, type RefObject } from "react"

/**
 * 讀到哪一章，以及點導覽捲到某一章。用在每一種規格書外殼。
 *
 * mainRef → 規格內容的捲動容器
 * sections → 規格內容
 * onEnter → 讀到另一章時要做的事
 * startNo → 一打開停在哪，沒寫就是第一章
 */
const useSpecActive = (
  mainRef: RefObject<HTMLElement | null>,
  sections: SpecSection[],
  onEnter?: (no: string | undefined) => void,
  startNo = sections[0]?.no,
) => {
  /** 讀到哪一章 */
  const [activeNo, setActiveNo] = useState<string | undefined>(startNo)
  /** 點了章節之後，讀者還沒自己捲動 */
  const jumpingRef = useRef(false)

  /** 讀到另一章 → 選中它 */
  const handleActivate = useMemoizedFn((no: string | undefined) => {
    if (no === activeNo) return
    setActiveNo(no)
    onEnter?.(no)
  })

  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    const chapters = Array.from(main.querySelectorAll("[data-no]"))
    const observer = new IntersectionObserver(
      (entries) => {
        // 點章節捲過去的途中，選中的就是點的那一章
        if (jumpingRef.current) return
        // 有章節進出判定線 → 取開頭已經過線的最後一章，往回捲時前一章不會再進場一次，不能只看誰剛進場
        const line = entries[0]?.rootBounds?.bottom
        if (line === undefined) return
        const reached = chapters.filter(
          (el) => el.getBoundingClientRect().top <= line,
        )
        const current = reached[reached.length - 1] ?? chapters[0]
        handleActivate(current?.getAttribute("data-no") ?? undefined)
      },
      { root: main, rootMargin: "-15% 0px -75% 0px" },
    )
    chapters.forEach((el) => observer.observe(el))
    // 讀者自己捲動 → 選中的改回跟著讀到哪
    const release = () => {
      jumpingRef.current = false
    }
    const inputs = ["wheel", "touchmove", "pointerdown", "keydown"]
    inputs.forEach((type) =>
      window.addEventListener(type, release, { passive: true }),
    )
    return () => {
      observer.disconnect()
      inputs.forEach((type) => window.removeEventListener(type, release))
    }
  }, [])

  /** 點章節 → 捲到那一章，隔太多章就直接到位 */
  const handleSelect = useMemoizedFn((no: string) => {
    const main = mainRef.current
    const target = main?.querySelector<HTMLElement>(`[data-no="${no}"]`)
    if (!main || !target) return
    const order = sections.map((section) => section.no)
    const from = order.indexOf(activeNo ?? "")
    const distance = Math.abs(order.indexOf(no) - from)
    jumpingRef.current = true
    handleActivate(no)
    main.scrollTo({
      top: target.offsetTop - SPEC_CHAPTER_LAND_GAP,
      behavior: distance >= SPEC_JUMP_DIRECT_FROM ? "auto" : "smooth",
    })
  })

  return { activeNo, onSelect: handleSelect }
}

export default useSpecActive
