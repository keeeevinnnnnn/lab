import type { SpecRefTarget } from "./types"
import { createContext, useContext, type ReactNode } from "react"

/** 原地打開的一塊要放什麼：參照指到的原文，或自己給的內容 */
export type SpecPeekView = {
  /** 參照指到哪 */
  target?: SpecRefTarget
  /** 自己給的內容，圖上的一個字用 */
  custom?: { title: string; content: ReactNode }
}

type PeekContextValue = {
  /** 開著的是哪一顆連結；在打開的那一塊裡面沒有 */
  openKey?: string
  /** 打開的那一塊的 id，給連結指過去 */
  panelId: string
  /** 這一塊是從哪一顆連結打開的，在打開的那一塊裡面才有 */
  originEl?: HTMLElement
  /** 很長的內容已經全部打開 */
  isAll?: boolean
  /** 很長的內容全部打開 */
  onAll?: () => void
  /** 點連結 → 打開或收起；在打開的那一塊裡面點 → 同一塊換內容 */
  onToggle: (key: string, view: SpecPeekView, el: HTMLElement) => void
}

/** 連結要打開在哪裡：表格的一列、一行字、一條清單各有自己的，都不在裡面就是 null */
export const PeekContext = createContext<PeekContextValue | null>(null)

/** 取這裡的連結要打開在哪裡 */
export const usePeek = () => useContext(PeekContext)
