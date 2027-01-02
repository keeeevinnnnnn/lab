import type { SpecBlock, SpecSection } from "../types"

/**
 * 複製給誰的 AI：
 * frontend → 前端
 * backend → 後端
 * qa → QA
 **/
export type SpecRole = "frontend" | "backend" | "qa"

/** 複製多少：no 是小節或章的編號，整份沒有 */
export type SpecScope = { kind: "item" | "section" | "all"; no?: string }

/** 一段話、幾條、一張表：其餘的積木都先換成這三種再寫成文字 */
export type SpecSimpleBlock = Extract<
  SpecBlock,
  { type: "text" } | { type: "notes" } | { type: "table" }
>

/** 後端要做的一件事 */
export type SpecBackendTask = {
  title: string
  text: string
  /** 哪幾節的畫面需要 */
  at: string[]
  /** 做這件事要看的內容 */
  blocks?: SpecBlock[]
}

/** 一份規格怎麼分給前端、後端、QA 各自的 AI */
export type SpecHandoff = {
  /** 頁面路由的名稱，也是純文字網址的資料夾名 */
  slug: string
  /** 這份在改什麼，一句話 */
  about: string
  /** 整份都適用的幾條 */
  rules: Record<SpecRole, string[]>
  /**
   * 哪一章、哪一節只給誰看，空的就是都不給。沒寫的照這樣分：
   * 分類是「後端」的章 → 後端與 QA
   * 整章要對方回答的章 → 標題寫「請誰回答」的那個團隊
   * 其餘 → 前端與 QA
   */
  teams?: Record<string, SpecRole[]>
  /** 這一節給這個團隊的內容，沒有就照規格原文 */
  getBlocks?: (
    no: string,
    role: SpecRole,
    scope: SpecScope,
  ) => SpecBlock[] | undefined
  /** 章節開頭那段話要換成什麼，空字串就不帶；沒有就照規格原文 */
  getIntro?: (no: string, role: SpecRole) => string | undefined
  /** 接在最後的說明，只放這幾節用得到的 */
  getTail?: (
    nos: string[],
    role: SpecRole,
    scope: SpecScope,
  ) => { title: string; blocks: SpecBlock[] }[]
  /** 寫在前端的畫面裡、但要後端做的事；要後端回答的題目從規格自己取 */
  tasks?: SpecBackendTask[]
}

/** 純文字要寫的出處 */
export type SpecHandoffMeta = {
  /** 規格頁的網址，不帶小節 */
  page: string
  /** 純文字網址的開頭 */
  files: string
  /** 這一版的日期 */
  date: string
}

/** 一份要產生純文字檔的規格 */
export type SpecTextSource = {
  title: string
  sections: SpecSection[]
  handoff: SpecHandoff
}
