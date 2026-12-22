import type { ReportContextValue, ReportTipApi } from "./types"
import { createContext, useContext } from "react"
import type { PointerEvent, ReactNode } from "react"

/** 報表各處共用的狀態與操作 */
export const ReportContext = createContext<ReportContextValue | null>(null)

/** 取報表共用的狀態與操作 */
export const useReport = () => {
  const context = useContext(ReportContext)
  if (!context) throw new Error("useReport 要用在 ReportPage 裡")
  return context
}

/** 提示層的轉接：外殼先拿到 api 發給各處用，提示層掛上後用 bind 接到真的那一個 */
export const createReportTipBridge = () => {
  let target: ReportTipApi | null = null
  const api: ReportTipApi = {
    show: (content, x, y) => target?.show(content, x, y),
    hide: () => target?.hide(),
  }
  return {
    api,
    bind: (next: ReportTipApi | null) => {
      target = next
    },
  }
}

/** 滑鼠停留的提示：回傳一個函數，給內容就得到要掛在元素上的三個事件 */
export const useReportTip = () => {
  /** 提示層 */
  const { tip } = useReport()

  return (content: ReactNode) => ({
    onPointerEnter: (event: PointerEvent) =>
      tip.show(content, event.clientX, event.clientY),
    onPointerMove: (event: PointerEvent) =>
      tip.show(content, event.clientX, event.clientY),
    onPointerLeave: tip.hide,
  })
}
