import type { PortalIconName } from "./shotIcons"

/** 不在這一塊的表裡、但現在與改版後不一樣的字 */
export type PortalPair = {
  now: string
  after: string
  /** 在改字清單不只一節時，寫明是哪一節 */
  fileNo?: string
  /** 同一節的試算表有好幾筆一樣的字時，寫明是哪一筆 */
  sheet?: string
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

/** 圖上看不到的幾個字，寫在圖下面的細節裡，place 是它在畫面的哪裡 */
export type PortalStrip = { place: string; cells: PortalCell[] }

/**
 * 篩選列的一格：
 * 有 icon → 輸入框，isSelect 是下拉選單。提示文字跟名稱是同一個字時不寫 hint，兩個都會畫
 * quicks → 日期的快捷鈕，第一顆是選中的，isNoneOn 是一顆都沒選
 * dates → 日期區間，起與訖
 * check → 勾選框
 * button → 按鈕
 */
export type PortalScreenFilter =
  | {
      icon: PortalIconName
      name: PortalCell
      hint?: PortalCell
      isSelect?: boolean
    }
  | { quicks: PortalCell[]; isNoneOn?: boolean }
  | { dates: string[] }
  | { check: PortalCell }
  | { button: PortalCell }

/**
 * 格子裡的一行字，look 是它的樣子：
 * link → 藍色連結
 * green、red、blue、gray、orange、yellow → 狀態的色塊
 * up、down、info、warn、violet → 綠、紅、藍、黃、紫的字
 * button、buttonRed、buttonLine → 藍底、紅底、只有外框的按鈕
 */
export type PortalScreenLine = {
  text: PortalCell
  look?:
    | "link"
    | "green"
    | "red"
    | "blue"
    | "gray"
    | "orange"
    | "yellow"
    | "up"
    | "down"
    | "info"
    | "warn"
    | "violet"
    | "button"
    | "buttonRed"
    | "buttonLine"
}

/** 照後台畫的一欄 */
export type PortalScreenColumn = {
  name: PortalCell
  /** 一欄拆成兩欄時的第二欄 */
  isSecond?: boolean
  /** 欄名上面跨欄的分組標題，相鄰同一個的合成一格 */
  group?: PortalCell
  /** 一格好幾顆按鈕，放得下就排同一行 */
  isWrap?: boolean
  /** 一筆示意資料一格，一格好幾行寫成陣列 */
  values: (PortalScreenLine | string | (PortalScreenLine | string)[])[]
}

/** 照後台真的畫面畫的一頁：麵包屑 → 返回鈕 → 篩選列 → 頁籤 → 總計 → 表格 */
export type PortalScreenShot = {
  kind: "screen"
  /** 從別頁點進來的，有一顆返回鈕 */
  hasBack?: boolean
  filters?: PortalScreenFilter[]
  /** 頁籤，isOn 是目前停在哪一個 */
  tabs?: { name: PortalCell; isOn?: boolean }[]
  /** 表格上方的總計，button 是旁邊的按鈕 */
  totals?: ({ name: PortalCell; value: string } | { button: PortalCell })[]
  columns?: PortalScreenColumn[]
  /** 表格的最後一列是總計 */
  hasTotal?: boolean
}

/**
 * 彈窗裡的一列：
 * account → 帳號，值是藍字
 * input → 輸入框
 * choice → 同一行的單選，第一個是選中的
 * box → 一塊有框的資料，tail 是名稱後面不改的字
 * sum → 靠右的一行餘額
 * radios → 單選，每個選項底下有一行說明
 * text → 置中的一句話
 * amount → 置中的金額
 */
export type PortalDialogRow =
  | { type: "account"; name: PortalCell; value: string }
  | {
      type: "input"
      name: PortalCell
      hint: PortalCell
      icon?: PortalIconName
      /** 已經填好的，hint 是填的值 */
      isFilled?: boolean
    }
  | { type: "choice"; name: PortalCell; options: PortalCell[] }
  | {
      type: "box"
      name: PortalCell
      rows: { name: PortalCell; tail?: string; value: string }[]
    }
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

/** 表單的一列 */
export type PortalFormRow = {
  name: PortalCell
  isRequired?: boolean
  parts: PortalFormPart[]
}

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

/** 個人中心的卡片 */
export type PortalCardShot = {
  kind: "cards"
  cards: { name: PortalCell; value: string }[]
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
  | PortalScreenShot
  | PortalDialogShot
  | PortalFormShot
  | PortalLoginShot
  | PortalCardShot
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
