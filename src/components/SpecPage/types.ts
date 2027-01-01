import type { ReactNode } from "react"

/**
 * 總覽表一格的記號：
 * on → 看得到
 * off → 看不到
 * unknown → 規格沒有寫明
 */
export type SpecMark = "on" | "off" | "unknown"

/**
 * 示意圖上方的標籤是哪一種：
 * mark → 標出要改的字
 * done → 改完的樣子、改版後
 * now → 現在的樣子
 * open → 還沒定的做法
 */
export type SpecShotTone = "mark" | "done" | "now" | "open"

/**
 * 示意圖上的記號是哪一種：
 * new → 要改的
 * hold → 先不要改的
 */
export type SpecHintTone = "new" | "hold"

/** 卡頭的操作提示：圖上的記號各是什麼意思，再接一句怎麼操作 */
export type SpecHint = {
  /** 記號，長得跟圖上一樣 */
  marks: { tone: SpecHintTone; label: string }[]
  /** 怎麼操作，例「點圖上的字看說明」 */
  text: string
}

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
  /** 點的是規則表的哪一列 */
  row?: string
  /** 不是讀者點的，是讀到那一章自動換的 */
  isAuto?: boolean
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

/**
 * 新舊對照：哪一欄是現在、哪一欄是改版後，從 0 起算。
 * 這兩欄的欄名畫成標籤，欄名裡空一格之後的字畫成標籤旁的小字（「現在 English」）
 */
export type SpecVersions = {
  /** 現在的在第幾欄 */
  now: number
  /** 改版後的在第幾欄 */
  after: number
  /** 改版後右邊連著幾欄譯文 */
  locals?: number
  /** 先不要改的：改版後那一欄不上色 */
  isHold?: boolean
  /** 改版後那一格夾著別的字：只有標粗的算新字 */
  isMixed?: boolean
  /** 接連幾列的舊字一樣時，第一格併成一格，底下寫分成幾種 */
  isGrouped?: boolean
}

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

/** 還沒定的一件事，幾種做法並排，只看不能點 */
export type SpecPlansBlock = {
  type: "plans"
  tag?: SpecTag
  /** 要決定的是哪一件事 */
  lead: string
  items: {
    name: string
    /** 選了會怎樣 */
    text: string
    /** 原文裡相關的話 */
    source?: string
  }[]
}

/**
 * 規格內容的一塊，文字裡的 [[4.3.5]] 是參照：
 * text → 一段話，可以掛一顆段落標籤；字留空就只有標籤
 * notes → 幾條補充
 * conditions → 要全部滿足的條件
 * table → 規則表，帶 scene 的列可以點了看畫面
 * compare → 對照表：對象 × 做法，每一格可以點了看畫面
 * plans → 還沒定的一件事，幾種做法並排，只看不能點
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
      /** 畫面上不畫欄名那一列；複製全文與原地展開照樣帶欄名 */
      isHeadHidden?: boolean
      /** 欄多又窄時：前兩欄內容疊成上下兩行（序號欄不算），其餘欄照舊排在右邊 */
      stack?: boolean
      /** 新舊對照的表才寫 */
      versions?: SpecVersions
      rows: {
        cells: string[]
        scene?: Scene
        note?: string
        /** 提供給產品參考的做法 */
        isSuggested?: boolean
        /** 新舊對照的表：新字還沒決定，等題目回覆 */
        isPending?: boolean
        /** 這一列自己的代號，畫面上不顯示；列名與新字都一樣的幾列靠它分開 */
        id?: string
      }[]
    }
  | SpecCompareBlock<Scene>
  | SpecPlansBlock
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
  /** 已上線的小節在原文有自己的編號：照樣標出來，也能被參照 */
  keepNo?: boolean
  /** 我們整理的、原文沒有的一節：導覽列出入口，複製全文時標明不是原文 */
  isDigest?: boolean
  /** 複製全文時寫在這一節標題下的一句，例「索引，規則以各節為準」 */
  copyNote?: string
  /** 讀本外殼：整節由頁面自己畫，blocks 只給複製全文、參照與指回來的句子用 */
  isBoard?: boolean
  blocks: SpecBlock<Scene>[]
}

/** 規格的一個章節 */
export type SpecSection<Scene extends string = string> = {
  /** 章節編號 */
  no: string
  title: string
  /** 章節名稱下的小字 */
  change: string
  /** 章節摘要，空字串就不顯示 */
  summary: string
  /** 卡頭最右邊的操作提示，只在畫面上看得到，不進複製全文 */
  hint?: SpecHint
  /** 這一章整章要對方回覆 → 外框換成琥珀 */
  tone?: "ask"
  /**
   * 這一章會動到別的小節：在那些小節底下標一句指回來。
   * label → 標籤上的字，例「提案定案後可能改寫」
   * to → 會動到的小節編號
   * 整章要對方回覆的章不用寫，它提到的每一節自動標「待確認」
   */
  backlink?: { label: string; to: string[] }
  /** 導覽裡歸到哪個分類（前端、後端），沒寫就不進分類 */
  group?: string
  /** 讀到這一章時右側換成哪張畫面，沒寫就取這一章第一張 */
  scene?: Scene
  /** 讀本外殼：點出來的畫面只陪著那一列，那一列捲出畫面就換回這一章一開始那張 */
  isSceneLocal?: boolean
  /** 複製全文時寫在這一章標題下的一句，例「提案，尚未定案，不是本期規格」 */
  copyNote?: string
  items: SpecItem<Scene>[]
}

/** 一顆參照指到哪 */
export type SpecRefTarget = {
  /** 小節編號 */
  no: string
  /** 那一節規則表的哪一列：那一列第一格的字；寫了好幾列時是第一列 */
  row?: string
  /** 寫到的每一列，指到整節的是空的 */
  rows: string[]
  /** 畫面上怎麼稱呼那一列，沒寫就用列名 */
  label?: string
  /** 只顯示編號本身，不帶「見」：總覽表的列名用 */
  isBare: boolean
}

/** 規則表某一列的原文，參照原地打開時照樣帶出來 */
export type SpecQuote = {
  /** 那張表的欄名 */
  head: string[]
  /** 那一列每一格的字 */
  cells: string[]
  /** 那張表是新舊對照時，哪一欄是現在、哪一欄是改版後 */
  versions?: SpecVersions
  /** 新字還沒決定 */
  isPending?: boolean
}

/** 別章指回來的一句：這一節或這一列還有事沒定 */
export type SpecBacklink = {
  /** 標籤上的字，例「待確認」 */
  label: string
  /** 是哪一節提到的 */
  no: string
  /** 是那一節規則表的哪一列，不是表格就沒有 */
  row?: string
  /** 畫面上怎麼稱呼出處，例「5.2 第 4 題」 */
  name: string
  /** 那一列或那一節在問什麼，照出處的原文 */
  text: string
}

/**
 * 整份內容算出來的索引：
 * quotes → 每一列的原文，key 是「小節編號#列名」，同名的幾列放在一起
 * names → 畫面上怎麼稱呼，key 是「小節編號」或「小節編號#序號」
 * rowOwners → 規則表某幾列開頭的編號，它在哪一節、是哪幾列
 * backlinks → 指回來的句子，key 是「小節編號」或「小節編號#列名」
 */
export type SpecIndex = {
  quotes: Map<string, SpecQuote[]>
  names: Map<string, string>
  rowOwners: Map<string, { no: string; rows: string[] }>
  backlinks: Map<string, SpecBacklink[]>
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
  /** 用的是讀本外殼：參照是短籤、看畫面的鈕是圖示、列不鋪底 */
  isBook?: boolean
  /** 右側畫面目前的情境，手動操作過就是 null；在不是出處的小節裡一律是 null */
  sceneKey: string | null
  /** 右側正在顯示、但不是從這個小節點的那張畫面：只標一個點 */
  echoKey: string | null
  /** 右側這張畫面是從哪個小節點的，沒有就是還沒點過 */
  sourceNo?: string
  /** 讀者點的是規則表的哪一列，不是從表格點的就沒有 */
  sourceRow?: string
  /** 點了帶畫面的規則 → 畫面換成那個情境，順便記下從哪裡點的 */
  onPick: (scene: string, from?: SpecPickFrom) => void
  /** 點參照 → 跳到那個小節，順便記下原本在哪 */
  onJump: (no: string, from?: SpecJumpFrom, row?: string) => void
  /** 這一頁有的小節編號 */
  localRefs: Set<string>
  /** 每一列的原文與指回來的句子，讀本外殼才有 */
  index?: SpecIndex
  /** 畫出 isBoard 的小節 */
  renderBoard?: (no: string) => ReactNode
  /** 畫出參照指到的原文，有這個參照才會原地打開 */
  renderPeek?: (target: SpecRefTarget) => ReactNode
  /** 現在畫的是原地打開的那一塊，不是本文 */
  isPeek?: boolean
  /** 現在畫的是哪個小節 */
  itemNo?: string
  /** 原地打開的那一塊放在哪個小節裡 */
  hostNo?: string
  /** 狀態圖例的樣本 */
  samples: Record<string, ReactNode>
  /** 每一題選了哪個選項 */
  answers: Record<string, string>
  /** 選某一題的選項，再點一次取消 */
  onAnswer: (id: string, value: string) => void
}
