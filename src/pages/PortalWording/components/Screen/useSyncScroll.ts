import { useMemoizedFn } from "ahooks"
import type { SyntheticEvent } from "react"
import { useRef } from "react"

/** 兩張畫面裡的表格一起左右捲：回傳的事件掛在包住兩張的那一層 */
const useSyncScroll = () => {
  /** 讀者正在捲的那一張 */
  const leaderRef = useRef<Element | null>(null)

  /** 滑鼠移到、滾到或聚焦哪一張 → 由那一張帶著另一張捲 */
  const handleLead = useMemoizedFn((e: SyntheticEvent) => {
    leaderRef.current = (e.target as Element).closest("[data-scroll]")
  })

  /** 帶頭的那一張捲了 → 另一張跟到同一個位置 */
  const handleScroll = useMemoizedFn((e: SyntheticEvent) => {
    const leader = leaderRef.current
    if (!leader || e.target !== leader) return
    e.currentTarget.querySelectorAll("[data-scroll]").forEach((el) => {
      if (el !== leader) el.scrollLeft = leader.scrollLeft
    })
  })

  /** 由程式捲兩張之前呼叫，兩張各自捲到位，不互相帶 */
  const release = useMemoizedFn(() => {
    leaderRef.current = null
  })

  return {
    release,
    events: {
      onPointerOver: handleLead,
      onWheel: handleLead,
      onFocus: handleLead,
      onScrollCapture: handleScroll,
    },
  }
}

export default useSyncScroll
