import type { PortalIconName } from "./shotIcons"

/** 不在這一塊的表裡、但現在與改版後不一樣的字 */
export type PortalPair = { now: string; after: string }

/**
 * 畫面上的一格字：
 * 數字 → 這一塊要改的第幾個字，從 1 起算，跟規格表的列同一個順序
 * 一對字 → 別的小節在改的字，或跟著拆開的值
 * 字串 → 這次不改的字
 */
export type PortalCell = number | string | PortalPair

/**
 * 值的樣子：
 * link → 藍字連結
 * good → 綠底小標
 * gray → 灰底小標
 * ok → 綠字
 * red → 紅字
 * lines → 靠左的好幾行
 */
export type PortalTone = "link" | "good" | "gray" | "ok" | "red" | "lines"

/** 表格的一欄 */
export type PortalColumn = {
  name: PortalCell
  /** 每一筆資料在這一欄的值，一格有好幾行的寫成陣列 */
  values: (PortalCell | PortalCell[])[]
  /** 值的樣子，每一筆不同就照順序寫 */
  tone?: PortalTone | PortalTone[]
  /** 欄名上面跨欄的分組標題，相鄰同一個的合成一格 */
  group?: PortalCell
}

/**
 * 上方說明的欄位小條，一欄一格：
 * same → 沒改
 * changed → 換過欄名
 * focus → 正在講的字在這一欄
 */
export type PortalColumnState = "same" | "changed" | "focus"

/**
 * 篩選列的一項：
 * select → 下拉
 * input → 輸入框
 * box → 前面沒有名稱的輸入框，框裡只有提示文字
 * date → 日期，name 是前面的名稱，days 是框裡的字，沒寫就是一段起訖
 * chip → 白底的快捷鈕
 * check → 勾選框
 * button → 藍底按鈕
 */
export type PortalFilter =
  | { type: "select" | "input"; name: PortalCell; hint: PortalCell }
  | { type: "box"; hint: PortalCell }
  | { type: "date"; name?: PortalCell; days?: string[] }
  | { type: "chip"; name: PortalCell; isOn?: boolean }
  | { type: "check"; name: PortalCell }
  | { type: "button"; name: PortalCell }

/** 電腦版的一頁：麵包屑 → 篩選 → 頁籤 → 統計 → 表格 */
export type PortalPageShot = {
  kind: "page"
  filters?: PortalFilter[]
  tabs?: { names: PortalCell[]; active: number }
  /** 統計，button 是數字後面的按鈕 */
  stats?: { name: PortalCell; value: string; button?: PortalCell }[]
  columns?: PortalColumn[]
}

/**
 * 彈窗裡的一列：
 * account → 帳號，值是藍字
 * input → 輸入框
 * sum → 靠右的一行餘額
 * radios → 單選
 * text → 置中的一句話
 * amount → 置中的金額
 * tip → 紅色提示
 */
export type PortalDialogRow =
  | { type: "account"; name: PortalCell; value: string }
  | { type: "input"; name: PortalCell; hint: PortalCell }
  | { type: "sum"; text: PortalCell }
  | { type: "radios"; options: PortalCell[] }
  | { type: "text"; text: PortalCell }
  | { type: "amount"; name: PortalCell; value: string }
  | { type: "tip"; text: PortalCell }

/** 彈窗 */
export type PortalDialogShot = {
  kind: "dialog"
  /** 標題，沒有就是上面一顆圖示的提示彈窗 */
  title?: PortalCell
  rows: PortalDialogRow[]
  /** 線上沒有這個彈窗時，現在那一張改寫這一句 */
  missing?: string
}

/** 手機版的明細面板 */
export type PortalPhoneShot = {
  kind: "phone"
  title: PortalCell
  rows: { name: PortalCell; value: string; tone?: PortalTone }[]
  buttons: { name: PortalCell; tone: "violet" | "red" | "blue" }[]
}

/** 側邊欄的一項 */
export type PortalMenuItem = {
  icon: PortalIconName
  name: PortalCell
  /** 目前就在這一頁 */
  isActive?: boolean
}

/** 側邊欄選單 */
export type PortalMenuShot = {
  kind: "menu"
  items: PortalMenuItem[]
}

/** 表單右邊那一格裡的東西 */
export type PortalFormPart =
  | { type: "text"; text: PortalCell; tone?: PortalTone }
  | { type: "radio"; name: PortalCell; isOn?: boolean }
  | { type: "hint"; text: PortalCell }
  | { type: "button"; name: PortalCell }
  | { type: "sum"; name: PortalCell; value: string }

/** 左欄名、右值的框線表單 */
export type PortalFormShot = {
  kind: "form"
  title?: PortalCell
  rows: { name: PortalCell; isRequired?: boolean; parts: PortalFormPart[] }[]
}

/** 只有頁面最上面那一條，講的是第幾條麵包屑就畫哪一條 */
export type PortalCrumbShot = { kind: "crumb" }

/** 登入頁的卡片 */
export type PortalLoginShot = {
  kind: "login"
  /** Google 驗證碼欄位上面的標籤 */
  label: PortalCell
  /** Google 驗證碼欄位的提示文字 */
  hint: PortalCell
}

/** 一塊的示意畫面，現在與改版後用同一份排法 */
export type PortalShot = (
  | PortalPageShot
  | PortalDialogShot
  | PortalPhoneShot
  | PortalMenuShot
  | PortalFormShot
  | PortalCrumbShot
  | PortalLoginShot
) & {
  /** 這一張叫什麼，同一塊有好幾張時分得出來 */
  name: string
}

/** 一塊要改的字怎麼畫 */
export type PortalShotPlan = {
  /** 一張以上時，講到哪個字就換成有它的那一張 */
  shots: PortalShot[]
  /** 畫不出來的字 → 為什麼，key 是第幾個字 */
  absent?: Record<number, string>
  /** 不只換字的 → 短標，key 是第幾個字；拆成兩欄、拿掉的程式自己會標 */
  marks?: Record<number, string>
}
