import type { PortalBoard, PortalBoardAsk } from "../../types"
import { createContext, useContext } from "react"

type BoardContextValue = {
  /** 字卡版：舊字劃掉，還不能動的字標橘色 */
  isCard?: boolean
  /** 畫在圖裡的麵包屑 */
  crumb?: PortalBoard["crumb"]
  /** 圖上每一格要改的字，key 是那一格的代號 */
  lines: PortalBoard["lines"]
  /** 等回覆的題目，照圖上出現的順序 */
  asks: PortalBoardAsk[]
  /** 展開哪一個字，沒有就是收著 */
  openId?: string
  /** 展開列的 id，給點得開的字指過去 */
  detailsId: string
  /** 點一個字 → 展開或收起 */
  onToggle: (id: string) => void
}

/** 目前畫的是哪一節的大圖、展開哪一個字 */
export const BoardContext = createContext<BoardContextValue>({
  lines: new Map(),
  asks: [],
  detailsId: "",
  onToggle: () => {},
})

/** 取目前這張大圖的字與展開狀態 */
export const useBoard = () => useContext(BoardContext)
