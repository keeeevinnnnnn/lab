import type { PortalPair, PortalShot, PortalStrip } from "./shotTypes"
import type { SpecBacklink } from "@/components/SpecPage/types"

/**
 * 這個字在畫面上是什麼：
 * field → 欄名（預設）
 * value → 欄位裡的值
 * hint → 輸入框的佔位文字
 * tab → 頁籤
 * button → 按鈕
 * title → 彈窗或區塊的標題
 * line → 一整句話
 * menu → 側邊欄選單的一項
 * crumb → 麵包屑
 */
export type PortalWordLook =
  | "field"
  | "value"
  | "hint"
  | "tab"
  | "button"
  | "title"
  | "line"
  | "menu"
  | "crumb"

/** 一種情況：什麼時候 → 現在顯示什麼 → 改版後顯示什麼 */
export type PortalWordCase = {
  when: string
  now: string
  /** 沒寫就是還沒決定 */
  after?: string
  /** 還沒決定的，運營寫了什麼 */
  note?: string
}

/** 一個要改的字：now 是空字串就是現在沒有；after 換行是拆成幾個，空字串是拿掉 */
export type PortalWord = PortalPair & {
  /** 新字底下多出來的一行 */
  below?: string
  /** 不只換字的，還要動什麼，一句話 */
  more?: string
  look?: PortalWordLook
  /** 這個位置會出現的每一種情況 */
  cases?: PortalWordCase[]
  /** 拆成幾個、只有其中一個還沒決定時，是哪一個新字 */
  askedOnly?: string
  /** 這次先不要改的原因，一句完整的話 */
  hold?: string
  /** 手機版的同一欄存的是另一筆字，那幾筆現在的字 */
  phone?: PortalWordPhone[]
  /** 還有哪裡會一起變 */
  also?: string
}

/** 手機版的另一筆字，place 沒寫就是在明細裡 */
export type PortalWordPhone = Omit<PortalPair, "after"> & {
  place?: string
}

/**
 * 還不能動的字，為什麼：
 * hold → 這次先不要改
 * ask → 還沒有人決定
 */
export type PortalPending = "hold" | "ask"

/** 畫面上的一塊，對應規格的一個小節 */
export type PortalWordBlock = {
  /** 小節編號 */
  no: string
  title: string
  /** 圖上方的一段話 */
  lead?: string
  /** 這一塊現在的頁名跟整頁不一樣時才寫 */
  crumbNow?: string
  /** 這一塊的麵包屑跟整頁不一樣時才寫 */
  crumb?: string
  /** 麵包屑的每一種情況 */
  crumbCases?: PortalWordCase[]
  /** 運營沒寫、我們先定的，沒有意見就照做 */
  decided?: string[]
  words: PortalWord[]
}

/** 一個頁面，對應規格的一章 */
export type PortalWordPage = {
  /** 章號 */
  no: string
  title: string
  /** 運營文件的編號與頁面英文名 */
  change: string
  summary: string
  /** 線上現在的頁名 */
  crumbNow: string
  /** 改版後的麵包屑 */
  crumb: string
  blocks: PortalWordBlock[]
}

/** 一個字要去哪裡改，從改字清單查出來的 */
export type PortalWordSource = {
  /** 改字清單的哪一節 */
  no: string
  /** 那一節的哪一列 */
  row: string
  /** 怎麼改，例「放進試算表的新分頁」 */
  way: string
  /** 點開的面板裡用的短說法，例「試算表新分頁」 */
  shortWay: string
  /** 試算表原有的哪一筆：要改的，或新增時不動的 */
  sheet?: string
  /** 跟別筆列在一起時，標明是哪裡用的 */
  place?: string
  /** Filipino、Cebuano、Taglish */
  locals: string[]
}

/** 字卡上的一種情況，帶那個新字的譯文與去哪裡改 */
export type PortalBoardCase = PortalWordCase & {
  locals: string[]
  sources: PortalWordSource[]
}

/** 大圖上可以點開的一個字 */
export type PortalBoardWord = Pick<PortalWord, "also" | "more"> & {
  /** 這張大圖裡唯一的代號 */
  id: string
  /** 規格表的哪一列，別的小節在改的字沒有 */
  row?: string
  /** 空字串是現在沒有 */
  now: string
  /** 空字串是拿掉 */
  after: string
  /** Filipino、Cebuano、Taglish，沒有新字就是空的 */
  locals: string[]
  sources: PortalWordSource[]
  cases?: PortalBoardCase[]
  /** 還不能動的原因，圖上標的是現在的字 */
  pending?: PortalPending
  /** 手機版的另外幾筆字，新字跟這一個一樣 */
  phone: { place: string; now: string; sources: PortalWordSource[] }[]
  /** 格子裡的一種情況，點了開的是整欄的那張字卡 */
  isPart?: boolean
}

/** 全部列出來的一列 */
export type PortalBoardRow = Pick<
  PortalBoardWord,
  "now" | "after" | "locals" | "also"
> & {
  /** 這張大圖裡唯一的代號 */
  key: string
  /** 新字底下的小字：什麼情況、在畫面的哪裡 */
  hint?: string
  /** 手機版存的另一筆，圖上沒有畫 */
  isPhone?: boolean
  source?: PortalWordSource
}

/** 改的地方一樣的幾列 */
export type PortalBoardGroup = {
  source?: PortalWordSource
  rows: PortalBoardRow[]
}

/** 一格字拆出來的一個：要改的點得開，沒變的只有字 */
export type PortalBoardLine = string | PortalBoardWord

/** 大圖下方等回覆的一題，rows 是它問到圖上的哪幾個字，空的就是問整節 */
export type PortalBoardAsk = { link: SpecBacklink; rows: string[] }

/** 點開的面板的一列 */
export type PortalCardRow = {
  /** 這張面板裡唯一的代號 */
  key: string
  /** 這一列是什麼：電腦版、什麼情況、現在、要改的話 */
  label?: string
  /** 舊字，空字串是現在沒有 */
  now?: string
  /** 新字，空字串是拿掉；只看現在的字時沒有 */
  after?: string
  /** 三種譯文，空的就是沒有要翻的 */
  locals: string[]
  /** 沒有譯文時，三格合起來寫的一句 */
  rest?: string
  /** 還不能動的原因 */
  pending?: PortalPending
  /** 等哪幾題回覆 */
  asks: SpecBacklink[]
  sources: PortalWordSource[]
  /** 還沒定的新字，整列淡一階 */
  isLater?: boolean
}

/** 同一個舊字，在一個地方改成的新字 */
export type PortalSplitPlace = {
  place: string
  /** 空字串是拿掉 */
  after: string
  /** 還沒決定的，等待確認的哪一題，寫成「小節#題號」 */
  ask?: string
}

/** 同一個舊字，在不同地方改成的新字 */
export type PortalSplitWord = { now: string; places: PortalSplitPlace[] }

/** 一節的大圖 */
export type PortalBoard = {
  lead?: string
  /** 先不要改的字，圖上沒有這個字的也在裡面 */
  holds: PortalWord[]
  decided: string[]
  /** 畫在圖裡的麵包屑，沒有就是這張圖不畫 */
  crumb?: PortalPair
  strips: PortalStrip[]
  shots: PortalShot[]
  /** 圖上每一格要改的字，key 是那一格的代號 */
  lines: Map<string, PortalBoardLine[]>
  /** 圖上每一個點得開的字，照出現的順序 */
  words: PortalBoardWord[]
  /** 這次要改的每一個字，照改的地方分組 */
  groups: PortalBoardGroup[]
}

/**
 * 語言切換的示意畫面：
 * where → 在哪裡切換，登入後與登入頁
 * mixed → 切到菲律賓語，沒有譯文的字顯示英文
 */
export type PortalLangView = "where" | "mixed"

/** 示意畫面的狀態 */
export type PortalWordingState = {
  view: PortalLangView
  caption: string
}
