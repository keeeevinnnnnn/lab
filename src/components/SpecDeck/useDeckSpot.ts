import { SPEC_DECK_SPOT_EDGE, SPEC_DECK_SPOT_WAIT } from "./constants"
import type { SpecDeckSpot, SpecDeckWords } from "./types"
import { useMemoizedFn, useUpdateEffect } from "ahooks"
import { useEffect, useState, type RefObject } from "react"

/**
 * 找字過來的：等換頁的過場播完，把那個字框起來並捲進畫面。
 * 框到換節或關掉為止；圖上找不到就記下 isMissing
 *
 * at → 正在看哪一節
 * stageRef → 打開後那一頁
 */
const useDeckSpot = (
  at: string | undefined,
  stageRef: RefObject<HTMLElement>,
  words?: SpecDeckWords,
) => {
  /** 要找的字 */
  const [target, setTarget] = useState<SpecDeckSpot>()
  /** 圖上找不到 */
  const [isMissing, setIsMissing] = useState(false)
  const spot = target?.no === at ? target : undefined

  useEffect(() => {
    if (!spot || !words) return
    /** 框起來的那幾個 */
    let found: HTMLElement[] = []
    const timer = window.setTimeout(() => {
      const stage = stageRef.current
      if (!stage) return
      found = words.findSpots(stage, spot)
      setIsMissing(found.length === 0)
      found.forEach((el) => el.setAttribute("data-found", ""))
      const box = found[0]?.getBoundingClientRect()
      const { top, bottom } = SPEC_DECK_SPOT_EDGE
      const zoom = found[0]?.currentCSSZoom ?? 1
      if (
        box &&
        (box.top < top * zoom ||
          box.bottom > window.innerHeight - bottom * zoom)
      )
        found[0]?.scrollIntoView({ block: "center", behavior: "smooth" })
    }, SPEC_DECK_SPOT_WAIT)
    return () => {
      window.clearTimeout(timer)
      found.forEach((el) => el.removeAttribute("data-found"))
      setIsMissing(false)
    }
  }, [spot, words, stageRef])

  // 換到別節 → 不再找了，回來時不會又框起來
  useUpdateEffect(() => {
    if (!spot) setTarget(undefined)
  }, [at])

  /** 換成找這個字，沒有就是不找了 */
  const handleShow = useMemoizedFn((next?: SpecDeckSpot) => setTarget(next))

  return { spot, isMissing, onShow: handleShow }
}

export default useDeckSpot
