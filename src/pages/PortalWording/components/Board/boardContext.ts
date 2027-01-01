import type { PortalBoard, PortalBoardAsk } from "../../types"
import { createContext, useContext, type ReactNode } from "react"

/** 每一張圖的抬頭要寫的，整節共用 */
export type BoardHead = {
  /** 改完的樣子看哪一種語言，0 是 English */
  lang: number
  /** 換一種語言 */
  onLang: (lang: number) => void
  /** 第一次上線還是舊字的，改完的樣子要寫出來 */
  lateWords: string[]
  /** 圖上看不到的字有幾個，圖是表單或彈窗的不寫 */
  hiddenCount: number
  /** 動手前要知道的各有幾件：要先等誰的、還要問的、有先後的 */
  counts: { stops: number; asks: number; orders: number }
}

type BoardContextValue = BoardHead & {
  /** 畫在圖裡的麵包屑 */
  crumb?: PortalBoard["crumb"]
  /** 圖上每一格要改的字，key 是那一格的代號 */
  lines: PortalBoard["lines"]
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
  /** 畫的是改完的樣子，只寫新字 */
  isDone?: boolean
  /** 點開的是哪一個字，沒有就是收著 */
  openId?: string
  /** 上面那張圖點開的是哪一個字，這張同一欄跟著標出來 */
  upperId?: string
  /** 點開的那一塊，放在圖的正下方；沒有點開就是 null */
  panel?: ReactNode
  /** 點開的那一塊的 id，給點得開的字指過去 */
  panelId?: string
  /** 點一個字 → 打開或收起 */
  onToggle: (id: string, el: HTMLElement) => void
}

/** 目前畫的是哪一節的大圖、點開哪一個字 */
export const BoardContext = createContext<BoardContextValue>({
  lines: new Map(),
  asks: [],
  lang: 0,
  lateWords: [],
  hiddenCount: 0,
  counts: { stops: 0, asks: 0, orders: 0 },
  onLang: () => {},
  onToggle: () => {},
})

/** 取目前這張大圖的字與展開狀態 */
export const useBoard = () => useContext(BoardContext)
