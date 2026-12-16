import { applyRootFontSize } from "@/utils/rwd"
import { throttle } from "lodash"
import { useLayoutEffect } from "react"

/** resize 事件很密集，收斂更新頻率；leading + trailing 確保開頭立刻同步、結尾補最後一次 */
const RESIZE_THROTTLE_MS = 250

/**
 * 讓根節點 font-size 跟著 viewport 寬度走（旋轉、拖動視窗、iframe 被父層改寬）。
 *
 * 首次寫入不在這裡，而是在 `main.tsx` 的 `createRoot` 之前就同步做掉。
 * 原因：專案有不少元件在自己的 `useLayoutEffect` 量 DOM（ShadowText 量文字寬、
 * usePcModalCenter 量彈窗高…），而 layout effect 是「子先父後」，
 * 若首次寫入放在這個 hook（掛在 App 上），那些量測會先跑、量到 16px 的錯誤基準。
 *
 * 用 `useLayoutEffect` 而非 `useEffect`：resize 後補寫要在 paint 前完成，避免多一幀舊比例。
 */
export const useRootFontSize = () => {
  useLayoutEffect(() => {
    const onResize = throttle(
      () => {
        // 全螢幕（影片）期間 viewport 是整個螢幕，不該拿來驅動頁面 rem，否則整頁重排、滾動位置被夾
        if (document.fullscreenElement) return
        applyRootFontSize(window.innerWidth)
      },
      RESIZE_THROTTLE_MS,
      { leading: true, trailing: true },
    )

    // main.tsx 寫入到這裡掛載之間 viewport 可能已經變了（HMR、父層調整 iframe 寬），補一次
    applyRootFontSize(window.innerWidth)
    window.addEventListener("resize", onResize)

    return () => {
      // 先取消 throttle 佇列，避免 unmount 後還有 trailing call
      onResize.cancel()
      window.removeEventListener("resize", onResize)
    }
  }, [])
}
