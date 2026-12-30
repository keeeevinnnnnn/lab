import type { PortalIconName } from "./shotIcons"

/** 不在這一塊的表裡、但現在與改版後不一樣的字 */
export type PortalPair = {
  now: string
  after: string
  /** 在改字清單不只一節時，寫明是哪一節 */
  fileNo?: string
}

/** 第幾個字的其中一種情況，now 是那種情況現在顯示的字 */
export type PortalCaseCell = { of: number; now: string }

/**
 * 圖上的一格字：
 * 數字 → 這一塊要改的第幾個字，從 1 起算，跟規格表的列同一個順序
 * 一種情況 → 那個字的格子裡會出現的字，點了開那個字的字卡
 * 一對字 → 別的小節在改的字
 * 字串 → 這次不改的字
 */
export type PortalCell = number | string | PortalPair | PortalCaseCell

/** 表格的一欄 */
export type PortalColumn = {
  name: PortalCell
  /** 欄名上面跨欄的分組標題，相鄰同一個的合成一格 */
  group?: PortalCell
  /** 一筆示意資料：一格有好幾行寫成陣列，一欄拆成幾欄就照順序各放一個 */
  value: PortalCell | PortalCell[]
}

/** 表格上方的一排：不是欄名的字，place 是它在畫面的哪裡 */
export type PortalStrip = { place: string; cells: PortalCell[] }

/** 電腦版的一張表 */
export type PortalPageShot = { kind: "page"; columns: PortalColumn[] }

/** 篩選列的一格 */
export type PortalScreenFilter = {
  icon: PortalIconName
  name: string
  hint: PortalCell
  /** 下拉選單 */
  isSelect?: boolean
}

/**
 * 格子裡的一行字，look 是它的樣子：
 * link → 藍色連結
 * green、red、gray → 狀態的色塊
 */
export type PortalScreenLine = {
  text: PortalCell
  look?: "link" | "green" | "red" | "gray"
}

/** 照後台畫的一欄 */
export type PortalScreenColumn = {
  name: PortalCell
  /** 一筆示意資料一格，一格好幾行寫成陣列 */
  values: (PortalScreenLine | PortalScreenLine[] | string)[]
}

/** 照後台真的畫面畫的一頁：麵包屑 → 返回鈕 → 篩選列 → 表格 */
export type PortalScreenShot = {
  kind: "screen"
  /** 從別頁點進來的，有一顆返回鈕 */
  hasBack?: boolean
  filters?: PortalScreenFilter[]
  columns: PortalScreenColumn[]
}

/**
 * 彈窗裡的一列：
 * account → 帳號，值是藍字
 * input → 輸入框
 * sum → 靠右的一行餘額
 * radios → 單選，每個選項底下有一行說明
 * text → 置中的一句話
 * amount → 置中的金額
 */
export type PortalDialogRow =
  | { type: "account"; name: PortalCell; value: string }
  | { type: "input"; name: PortalCell; hint: PortalCell }
  | { type: "sum"; text: PortalCell }
  | { type: "radios"; options: PortalCell[] }
  | { type: "text"; text: PortalCell }
  | { type: "amount"; name: PortalCell; value: string }

/** 彈窗 */
export type PortalDialogShot = {
  kind: "dialog"
  /** 標題，沒有就是上面一顆圖示的提示彈窗 */
  title?: PortalCell
  rows: PortalDialogRow[]
}

/** 表單右邊那一格裡的東西 */
export type PortalFormPart =
  | { type: "text"; text: PortalCell; tone?: "ok" | "red" | "link" }
  | { type: "radio"; name: PortalCell; isOn?: boolean }
  | { type: "hint"; text: PortalCell }
  | { type: "button"; name: PortalCell }
  | { type: "sum"; name: PortalCell; value: string }

/** 表單的一列，see 是別的小節已經畫過的那幾列 */
export type PortalFormRow =
  | { name: PortalCell; isRequired?: boolean; parts: PortalFormPart[] }
  | { see: string }

/** 左欄名、右值的框線表單 */
export type PortalFormShot = {
  kind: "form"
  title?: PortalCell
  rows: PortalFormRow[]
}

/** 登入頁的卡片 */
export type PortalLoginShot = {
  kind: "login"
  /** Google 驗證碼欄位上面的標籤 */
  label: PortalCell
  /** Google 驗證碼欄位的提示文字 */
  hint: PortalCell
}

/** 側邊欄的一項 */
export type PortalMenuItem = {
  icon: PortalIconName
  name: PortalCell
  /** 目前就在這一頁 */
  isActive?: boolean
}

/** 側邊欄選單 */
export type PortalMenuShot = { kind: "menu"; items: PortalMenuItem[] }

/** 沒有畫面可以放在一起看的幾個字，一列一個 */
export type PortalRowsShot = { kind: "rows"; cells: number[] }

/** 一張示意圖，現在與改版後畫在同一張 */
export type PortalShot = (
  | PortalPageShot
  | PortalScreenShot
  | PortalDialogShot
  | PortalFormShot
  | PortalLoginShot
  | PortalMenuShot
  | PortalRowsShot
) & {
  /** 同一節有好幾張時，這一張叫什麼 */
  name?: string
}

/** 一節的大圖怎麼畫 */
export type PortalShotPlan = {
  strips?: PortalStrip[]
  shots: PortalShot[]
}
