import type { ReactNode } from "react"

/**
 * 總覽表一格的記號：
 * on → 看得到
 * off → 看不到
 * unknown → 規格沒有寫明
 */
export type SpecMark = "on" | "off" | "unknown"

/** 右側畫面可以切過去的一個情境 */
export type SpecScene<Scene extends string = string> = {
  value: Scene
  label: string
  /** 不放進欄頭的情境鈕，只能從規則點過去 */
  isHidden?: boolean
}

/** 照先後順序的一個步驟 */
export type SpecStep<Scene extends string = string> = {
  label: string
  /** 這一步對應的畫面 */
  scene: Scene
  lines: string[]
  /** 這條規則的調整來由 */
  note?: string
  /** 走到這一步會停下來的情況，各有一張畫面 */
  branches?: { label: string; scene: Scene }[]
}

/** 一條從頭走到尾的路 */
export type SpecJourney<Scene extends string = string> = {
  label: string
  /** 照順序經過的每一張畫面 */
  stops: {
    label: string
    scene: Scene
    /** 按了哪一顆鈕才到這一張 */
    via?: string
    /** 這一張的規則在哪個小節 */
    from?: string
  }[]
  /** 這條路的結尾：走完了，或原文寫到這裡就沒有了 */
  end: { isDone: boolean; text: string }
}

/** 可以撥的一個條件 */
export type SpecSwitch = { label: string; options: string[] }

/** 條件撥成某個組合時的結果 */
export type SpecSwitchCase<Scene extends string = string> = {
  /** 每個條件要撥到第幾個選項，順序對應條件；-1 是哪個都算 */
  when: number[]
  text: string
  scene?: Scene
}

/** 這張畫面是從哪裡點過來的 */
export type SpecPickFrom = {
  /** 哪個小節的規則 */
  no?: string
  /** 示意畫面上按了哪一顆鈕 */
  tap?: string
}

/**
 * 蓋在示意畫面上的這一層是誰跳的：
 * app → App 自己的彈窗
 * system → 手機系統
 * unknown → 原文沒寫
 */
export type SpecLayer = "app" | "system" | "unknown"

/** 右欄欄頭顯示的出處 */
export type SpecSource = {
  /** 小節編號 */
  no: string
  /** 小節名稱 */
  title: string
  /** 所在的章 */
  chapterNo: string
}

/**
 * 出處那一節現在在哪：
 * seen → 還看得到
 * up → 捲到上面去了
 * down → 在下面還沒捲到
 */
export type SpecItemSide = "seen" | "up" | "down"

/** 點參照跳走之前，讀者原本在哪 */
export type SpecJumpFrom = {
  /** 原本在讀的小節 */
  no?: string
  /** 點的那顆參照所在的列或小節，回來時標出來 */
  el?: Element | null
}

/** 一題的一個選項 */
export type SpecOption<Scene extends string = string> = {
  value: string
  label: string
  /** 選了會怎樣 */
  text?: string
  /** 選了之後的畫面 */
  scene?: Scene
  /** 提供給產品參考的選項 */
  isSuggested?: boolean
}

/**
 * 段落標籤，前後對照的兩段各掛一顆：
 * soft → 對照的那一邊（現況、原本的規則）
 * bright → 這次要談的那一邊
 * ask → 要讀者回覆的事
 */
export type SpecTag = { label: string; tone: "soft" | "bright" | "ask" }

/** 對照表：幾個對象各有同樣幾版做法，一格一張畫面 */
export type SpecCompareBlock<Scene extends string = string> = {
  type: "compare"
  /** 欄名：對象那一欄 → 每一版做法 */
  head: string[]
  /** 提供給產品參考的那一版做法，是欄名裡的第幾個 */
  suggest?: number
  rows: {
    /** 對象 */
    label: string
    /** 每一版做法會員看到什麼，順序對應欄名 */
    cells: { text: string; scene: Scene }[]
  }[]
}

/**
 * 規格內容的一塊，文字裡的 [[4.3.5]] 是參照：
 * text → 一段話，可以掛一顆段落標籤
 * notes → 幾條補充
 * conditions → 要全部滿足的條件
 * table → 規則表，帶 scene 的列可以點了看畫面
 * compare → 對照表：對象 × 做法，每一格可以點了看畫面
 * matrix → 總覽表：情況 × 元素
 * template → 文案模板，{名稱} 是變數
 * statuses → 狀態圖例，sample 對應頁面傳進來的樣本
 * steps → 照先後順序走的步驟
 * journey → 跨章節從頭走到尾的幾條路，走到原文沒寫的地方就停
 * switches → 幾個可以撥的條件，撥成什麼組合就顯示原文寫的結果
 * choice → 要讀者決定的一題，選了畫面跟著換
 */
export type SpecBlock<Scene extends string = string> =
  | { type: "text"; text: string; tag?: SpecTag }
  | { type: "notes"; items: string[] }
  | { type: "conditions"; lead: string; items: string[] }
  | {
      type: "table"
      head: string[]
      rows: {
        cells: string[]
        scene?: Scene
        note?: string
        /** 提供給產品參考的做法 */
        isSuggested?: boolean
      }[]
    }
  | SpecCompareBlock<Scene>
  | {
      type: "matrix"
      head: string[]
      rows: {
        label: string
        scene?: Scene
        /** 記號、結果、補充 */
        cells: [SpecMark, string, string?][]
      }[]
    }
  | {
      type: "template"
      lead: string
      lines: string[]
      vars: { names: string[]; text: string }[]
      example: string
      foot?: string
    }
  | {
      type: "statuses"
      items: { sample: string; when: string; look: string }[]
    }
  | { type: "steps"; items: SpecStep<Scene>[] }
  | { type: "journey"; items: SpecJourney<Scene>[] }
  | {
      type: "switches"
      items: SpecSwitch[]
      /** 原文寫了結果的組合，由上往下第一個對得上的算數 */
      cases: SpecSwitchCase<Scene>[]
    }
  | {
      type: "choice"
      /** 整頁唯一，記這一題選了什麼 */
      id: string
      /** 一個小節有好幾題時，這一題在問什麼 */
      title?: string
      options: SpecOption<Scene>[]
    }

/** 要讀者決定的一題 */
export type SpecChoiceBlock = Extract<SpecBlock, { type: "choice" }>

/** 規格的一個小節 */
export type SpecItem<Scene extends string = string> = {
  /** 小節編號 */
  no: string
  title: string
  /** 已上線、本期不變動 */
  isLegacy?: boolean
  /** 我們整理的、原文沒有的一節：導覽列出入口，複製全文時標明不是原文 */
  isDigest?: boolean
  blocks: SpecBlock<Scene>[]
}

/** 規格的一個章節 */
export type SpecSection<Scene extends string = string> = {
  /** 章節編號 */
  no: string
  title: string
  /** 章節名稱下的小字 */
  change: string
  summary: string
  /** 這一章整章要對方回覆 → 外框換成琥珀 */
  tone?: "ask"
  /** 導覽裡歸到哪個分類（前端、後端），沒寫就不進分類 */
  group?: string
  items: SpecItem<Scene>[]
}

/** 導覽的一段：同一個分類連著的幾章，或不進分類的幾章 */
export type SpecNavPart<Scene extends string = string> = {
  /** 分類名稱，沒有就是不進分類 */
  group?: string
  sections: SpecSection<Scene>[]
}

/** 規格內容各處共用的狀態與操作 */
/**
 * 規格書的主題：
 * light → 淺色（預設）
 * dark → 深色
 **/
export type SpecTheme = "light" | "dark"

/**
 * 規格書的文字：
 * tw → 繁體（預設）
 * cn → 簡體
 **/
export type SpecLang = "tw" | "cn"

export type SpecContextValue = {
  /** 右側畫面目前的情境，手動操作過就是 null */
  sceneKey: string | null
  /** 點了帶畫面的規則 → 畫面換成那個情境，順便記下從哪裡點的 */
  onPick: (scene: string, from?: SpecPickFrom) => void
  /** 點參照 → 跳到那個小節，順便記下原本在哪 */
  onJump: (no: string, from?: SpecJumpFrom) => void
  /** 這一頁有的小節編號 */
  localRefs: Set<string>
  /** 狀態圖例的樣本 */
  samples: Record<string, ReactNode>
  /** 每一題選了哪個選項 */
  answers: Record<string, string>
  /** 選某一題的選項，再點一次取消 */
  onAnswer: (id: string, value: string) => void
}
