import { useClickAway, useEventListener } from "ahooks"
import type { RefObject } from "react"

/**
 * 小面板打開時，按 Esc 或點到外面就收起。
 * 這一下 Esc 只用來收面板，不會再讓整頁回首頁
 *
 * isOpen → 面板有沒有打開
 * refs → 點在這幾塊裡面不算外面
 */
const useDismiss = (
  isOpen: boolean,
  refs: RefObject<HTMLElement>[],
  onDismiss: () => void,
) => {
  useClickAway(
    () => {
      if (isOpen) onDismiss()
    },
    refs,
    "pointerdown",
  )

  useEventListener(
    "keydown",
    (event: KeyboardEvent) => {
      if (!isOpen || event.key !== "Escape") return
      event.stopPropagation()
      onDismiss()
    },
    { capture: true },
  )
}

export default useDismiss
