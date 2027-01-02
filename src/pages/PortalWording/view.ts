import { useSyncExternalStore } from "react"

/** 正在怎麼看大圖，每一節共用，換小節不會跳掉 */
type PortalView = {
  /**
   * 看哪一面：
   * mark → 要改的字
   * done → 改完的樣子
   **/
  side: "mark" | "done"
  /** 改完的樣子看哪一種語言，0 是 English */
  lang: number
}

let view: PortalView = { side: "mark", lang: 0 }
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** 換一面或換一種語言 */
export const setPortalView = (next: Partial<PortalView>) => {
  view = { ...view, ...next }
  listeners.forEach((listener) => listener())
}

/** 空白鍵換到另一面，找字與跳到某一列時回到要改的字 */
export const PORTAL_FLIP = {
  onToggle: () =>
    setPortalView({ side: view.side === "mark" ? "done" : "mark" }),
  onReset: () => setPortalView({ side: "mark" }),
}

/** 取正在怎麼看大圖 */
export const usePortalView = () => useSyncExternalStore(subscribe, () => view)
