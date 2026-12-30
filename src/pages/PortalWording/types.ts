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

/** 一個要改的字 */
export type PortalWord = {
  /** 線上現在的字，空字串是現在沒有 */
  now: string
  /** 改版後的字，換行是拆成兩個字，空字串是拿掉 */
  after: string
  /** 要留意的 */
  note?: string
  look?: PortalWordLook
}

/** 畫面上的一塊，對應規格的一個小節 */
export type PortalWordBlock = {
  /** 小節編號 */
  no: string
  title: string
  /** 表格上方的一段話 */
  lead?: string
  /** 這一塊現在的頁名跟整頁不一樣時才寫 */
  crumbNow?: string
  /** 這一塊的麵包屑跟整頁不一樣時才寫 */
  crumb?: string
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

/**
 * 語言切換的示意畫面：
 * listNow → 側邊欄裡的語言清單，現在的樣子
 * listAfter → Account 選單裡的語言清單，改版後
 * loginNow → 登入頁，現在的樣子
 * loginKeep → 登入頁，改版後留著語言下拉、拿掉國旗
 * loginAfter → 登入頁，改版後連語言下拉一起拿掉
 * mixed → 切到菲律賓語，沒有譯文的字顯示英文
 */
export type PortalLangView =
  "listNow" | "listAfter" | "loginNow" | "loginKeep" | "loginAfter" | "mixed"

/** 示意畫面的狀態：語言切換，或某一塊的字（focus 是正在講的那一個） */
export type PortalWordingState =
  | {
      kind: "lang"
      view: PortalLangView
      caption: string
      /** 這個做法還沒定 */
      isOpen?: boolean
    }
  | {
      kind: "word"
      page: PortalWordPage
      block: PortalWordBlock
      focus: number | null
      caption: string
    }
