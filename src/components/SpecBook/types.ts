import type { SpecIndex, SpecRefTarget } from "@/components/SpecPage/types"
import type { ReactNode } from "react"

/** 放在第一章前面的總覽，不編章號 */
export type SpecBookOverview = {
  /** 名稱，導覽最上面也列這一項 */
  title: string
  /** 複製全文時寫在最前面的純文字 */
  copy: string
  content: ReactNode
}

/** 一個分類的說明，畫在分類標題上 */
export type SpecBookGroup = {
  /** 分類名稱下的一句 */
  lead: string
  /** 這一區是我們整理的，不是規格 */
  isNotes?: boolean
}

/** 規格內容各章共用、不跟著某一章畫面變的那幾樣 */
export type SpecBookShared = {
  /** 點參照 → 跳到那個小節 */
  onJump: (no: string, from?: { el?: Element | null }, row?: string) => void
  /** 這一頁有的小節編號 */
  localRefs: Set<string>
  /** 每一列的原文與指回來的句子 */
  index: SpecIndex
  /** 畫出 isBoard 的小節 */
  renderBoard?: (no: string) => ReactNode
  /** 畫出參照指到的原文，在原地打開 */
  renderPeek: (target: SpecRefTarget) => ReactNode
}
