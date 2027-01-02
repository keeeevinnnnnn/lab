import { SPEC_DECK_READY } from "./constants"
import { useEffect, useState } from "react"

/** 可以畫幾張縮圖了：一開始只畫第一張，等頁面閒下來再一張一張補 */
const useDeckReady = (total: number) => {
  const { first, wait, step } = SPEC_DECK_READY

  /** 畫到第幾張 */
  const [count, setCount] = useState(first)

  useEffect(() => {
    if (count >= total) return
    const timer = window.setTimeout(
      () => setCount(count + 1),
      count === first ? wait : step,
    )
    return () => window.clearTimeout(timer)
  }, [count, total, first, wait, step])

  return count
}

export default useDeckReady
