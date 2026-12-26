import { findSpecItem } from "./constants"
import type { SpecItemSide } from "./types"
import { useEffect, useState, type RefObject } from "react"

/**
 * 某個小節現在在哪：還看得到（中間欄裡露出任何一部分就算）、捲到上面去了、還在下面。
 * 用在右欄的出處標：出處不在眼前時指出它在哪個方向
 *
 * mainRef → 中間欄的捲動容器
 * no → 小節編號，沒有就一律當作看得到
 */
const useSpecItemSeen = (
  mainRef: RefObject<HTMLElement | null>,
  no: string | undefined,
): SpecItemSide => {
  /** 目前看不到的那個小節，與它在哪個方向 */
  const [away, setAway] = useState<{ no: string; side: SpecItemSide }>()

  useEffect(() => {
    const main = mainRef.current
    const target = no && main && findSpecItem(main, no)
    if (!no || !main || !target) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry || entry.isIntersecting) return setAway(undefined)
        const top = entry.rootBounds?.top ?? 0
        setAway({
          no,
          side: entry.boundingClientRect.top < top ? "up" : "down",
        })
      },
      { root: main },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [mainRef, no])

  return away && away.no === no ? away.side : "seen"
}

export default useSpecItemSeen
