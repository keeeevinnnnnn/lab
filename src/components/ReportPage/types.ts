import type { ComponentType, ReactNode } from "react"

/**
 * 報表顯示的文字：
 * cn → 簡體（原文）
 * tw → 繁體（只換字，不換用詞）
 */
export type ReportLang = "cn" | "tw"

/**
 * 資料色：
 * blue → 主序列
 * orange / aqua / red / violet / green → 其餘類別，順序固定
 * mute → 退到背景的對照組
 */
export type ReportColor =
  "blue" | "orange" | "aqua" | "red" | "violet" | "green" | "mute"

/**
 * 數字後面的小標籤：
 * p → 披露
 * d → 推算
 * j → 判斷
 */
export type ReportTagKind = "p" | "d" | "j"

/**
 * 旁註的種類：
 * key → 要點
 * cal → 口徑
 * warn → 留意
 * how → 讀法
 */
export type ReportNoteKind = "key" | "cal" | "warn" | "how"

/**
 * 狀態膠囊的樣子：
 * solid → 實心
 * line → 細框
 * dash → 虛線框
 */
export type ReportPillKind = "solid" | "line" | "dash"

/**
 * 等級：
 * hi → 高
 * mid → 中
 * low → 低
 */
export type ReportLevel = "hi" | "mid" | "low"

/** 條列的一條：純文字，或文字加出處編號 */
export type ReportBullet = string | [string, string[]]

/** 一條出處 */
export type ReportSource = {
  /** 編號，正文裡的小標籤就是它 */
  id: string
  /** 分級代號 */
  tier: string
  /** 發布方 */
  pub: string
  date: string
  title: string
  /** 原文連結，項目內文檔是空字串 */
  url: string
}

/** 報表的一頁 */
export type ReportPageEntry = {
  /** 頁碼，兩位數字串 */
  no: string
  title: string
  /** 這一頁的內容 */
  Content: ComponentType
}

/** 導覽裡的一組頁面 */
export type ReportGroup = {
  title: string
  pages: ReportPageEntry[]
}

/** 表頭的一欄：純文字，或指定靠右、不換行 */
export type ReportTableHead =
  | string
  | {
      t: string
      /** 數字欄，靠右 */
      n?: boolean
      /** 不換行 */
      nw?: boolean
    }

/** 表格的一列：一般列，或要標出來的那一列 */
export type ReportTableRow = string[] | { em: true; c: string[] }

/** 一張表：格子裡的文字照富文字的記號寫 */
export type ReportTableData = {
  head: ReportTableHead[]
  rows: ReportTableRow[]
}

/** 提示層的操作 */
export type ReportTipApi = {
  /** 在游標旁顯示 */
  show: (content: ReactNode, x: number, y: number) => void
  hide: () => void
}

/** 報表各處共用的狀態與操作 */
export type ReportContextValue = {
  lang: ReportLang
  /** 把原文換成目前顯示的文字 */
  t: (text: string) => string
  /** 這份報表的網址開頭 */
  basePath: string
  /** 目前在哪一頁 */
  pageNo: string
  /** 出處，用編號查 */
  sources: Map<string, ReportSource>
  /** 出處分級的名稱 */
  tiers: Record<string, string>
  /** 出處列表在哪一頁 */
  sourcePageNo: string
  /** 正在看哪一條出處的浮層 */
  openSourceId: string | null
  /** 點出處標籤 → 在它旁邊開浮層 */
  onSource: (id: string, anchor: HTMLElement) => void
  tip: ReportTipApi
}
