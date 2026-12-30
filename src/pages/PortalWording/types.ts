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

/** 一個要改的字：now 是空字串就是現在沒有；after 換行是拆成幾個，空字串是拿掉 */
export type PortalWord = PortalPair & {
  /** 要留意的 */
  note?: string
  look?: PortalWordLook
}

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
  words: PortalWord[]
  /** 手機版明細的同一批欄位，存的是另一筆字 */
  phoneWords?: PortalPair[]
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
  /** 怎麼改，例「只改前端檔案」 */
  way: string
  /** Filipino、Cebuano、Taglish */
  locals: string[]
  /** 改檔時要留意的 */
  note: string
}

/** 大圖上可以點開的一個字 */
export type PortalBoardWord = {
  /** 這張大圖裡唯一的代號 */
  id: string
  /** 規格表的哪一列，別的小節在改的字沒有 */
  row?: string
  /** 空字串是現在沒有 */
  now: string
  /** 空字串是拿掉 */
  after: string
  /** 除了換字，還要改版面或程式 */
  isMore: boolean
  /** 運營寫了，但這次不做 */
  isHold: boolean
  /** Filipino、Cebuano、Taglish，沒有新字就是空的 */
  locals: string[]
  sources: PortalWordSource[]
  /** 這一節寫的說明 */
  note: string
}

/** 一格字拆出來的一個：要改的點得開，沒變的只有字 */
export type PortalBoardLine = string | PortalBoardWord

/** 大圖下方等回覆的一題，rows 是它問到圖上的哪幾個字，空的就是問整節 */
export type PortalBoardAsk = { link: SpecBacklink; rows: string[] }

/** 一節的大圖 */
export type PortalBoard = {
  lead?: string
  strips: PortalStrip[]
  shots: PortalShot[]
  /** 圖上每一格要改的字，key 是那一格的代號 */
  lines: Map<string, PortalBoardLine[]>
  /** 圖上每一個點得開的字，照出現的順序 */
  words: PortalBoardWord[]
  /** 手機版明細存的另一批字 */
  phoneWords: PortalBoardWord[]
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
