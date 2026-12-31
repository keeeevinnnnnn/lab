import type { PortalBoard } from "../../types"
import { createContext, useContext } from "react"

type BoardContextValue = {
  /** 畫在圖裡的麵包屑 */
  crumb?: PortalBoard["crumb"]
  /** 圖上每一格要改的字，key 是那一格的代號 */
  lines: PortalBoard["lines"]
  /** 畫的是改完的樣子，只寫新字 */
  isDone?: boolean
  /** 點開的是哪一個字，沒有就是收著 */
  openId?: string
  /** 上面那張圖點開的是哪一個字，這張同一欄跟著標出來 */
  upperId?: string
  /** 圖下方面板的 id，給點得開的字指過去 */
  panelId?: string
  /** 點一個字 → 打開或收起 */
  onToggle: (id: string, el: HTMLElement) => void
}

/** 目前畫的是哪一節的大圖、點開哪一個字 */
export const BoardContext = createContext<BoardContextValue>({
  lines: new Map(),
  onToggle: () => {},
})

/** 取目前這張大圖的字與展開狀態 */
export const useBoard = () => useContext(BoardContext)
