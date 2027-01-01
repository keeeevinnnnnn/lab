import type { PortalPair, PortalShot } from "./shotTypes"
import type { SpecBacklink, SpecRefTarget } from "@/components/SpecPage/types"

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
  after: string
}

/** 要先等別人做完才能換：label 是標籤上的字，text 是等什麼 */
export type PortalWait = { label: string; text: string }

/** 一個要改的字：now 是空字串就是現在沒有；after 換行是拆成幾個，空字串是拿掉 */
export type PortalWord = PortalPair & {
  /** 新字底下多出來的一行 */
  below?: string
  /** 不只換字的，還要動什麼，一句話 */
  more?: string
  /** 這個字要先等誰做完 */
  wait?: PortalWait
  look?: PortalWordLook
  /** 這個位置會出現的每一種情況 */
  cases?: PortalWordCase[]
  /** 這次先不要改的原因，一句完整的話 */
  hold?: string
  /** 手機版的同一欄存的是另一筆字，那幾筆現在的字 */
  phone?: PortalWordPhone[]
}

/** 手機版的另一筆字，place 沒寫就是在明細裡 */
export type PortalWordPhone = Omit<PortalPair, "after"> & {
  place?: string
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
  /** 麵包屑的每一種情況 */
  crumbCases?: PortalWordCase[]
  /** 不屬於圖上哪一個字的，要先等誰做完 */
  waits?: PortalWait[]
  /** 不屬於圖上哪一個字的，不只換字還要動什麼 */
  mores?: string[]
  /** 圖上沒畫、不寫會做錯的 */
  unseen?: string[]
  /** 圖上沒畫的那幾句裡，也要去改字清單換的字 */
  unseenWords?: PortalPair[]
  /** 新字容易看錯的，格子裡放的是什麼 */
  contents?: string[]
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

/** 一種改法：name 是完整的說法，short 是點開的面板裡用的，order 小的先做 */
export type PortalWordWay = { order: number; name: string; short: string }

/** 一個字要去哪裡改，從改字清單查出來的 */
export type PortalWordSource = {
  /** 改字清單的哪一節 */
  no: string
  /** 那一節的哪一列 */
  row: string
  /** 同名的幾列要分開時，那一列的完整名字 */
  rowFull: string
  /** 完整名字也一樣時，再加代號的名字 */
  rowExact: string
  /** 怎麼改 */
  way: PortalWordWay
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
export type PortalBoardWord = Pick<PortalWord, "more" | "wait"> & {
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
  /** 這次先不要改，圖上標的是現在的字 */
  isHold?: boolean
  /** 手機版的另外幾筆字，新字跟這一個一樣 */
  phone: { place: string; now: string; sources: PortalWordSource[] }[]
  /** 格子裡的一種情況，點了開的是整欄的那張字卡 */
  isPart?: boolean
  /** 細節裡「不只換字」寫的一句，跟面板裡的 more 不一樣才有 */
  moreLine?: string
  /** 新字容易看錯的，格子裡放的是什麼 */
  content?: string
}

/** 一格字拆出來的一個：要改的點得開，沒變的只有字 */
export type PortalBoardLine = string | PortalBoardWord

/** 等回覆的一題縮成一句話：問誰、現在先怎麼做 */
export type PortalAskBrief = {
  /** 第幾題 */
  row: string
  /** 只用在哪一節，每一節都一樣的不寫 */
  no?: string
  /** 問誰 */
  who: string
  text: string
  /** 問的是哪一格，跟新字一樣的不寫 */
  name?: string
  /** 問到的新字 */
  words?: string[]
  /** 只問手機版那一格的，那一格現在的字 */
  phones?: string[]
}

/** 這一節等回覆的一題，rows 是它問到圖上的哪幾個字，空的就是問整節 */
export type PortalBoardAsk = {
  link: SpecBacklink
  rows: string[]
  brief: PortalAskBrief
}

/** 圖上與細節裡掛的記號：wait 是要先等別人，ask 是先照改、還要問人 */
export type PortalWordState = "wait" | "ask"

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
  /** 這次先不要改 */
  isHold?: boolean
  /** 等哪幾題回覆，先不要改的才有 */
  asks?: SpecBacklink[]
  sources: PortalWordSource[]
  /** 之後才換的新字，整列淡一階 */
  isLater?: boolean
}

/** 同一個舊字，在一個地方改成的新字 */
export type PortalSplitPlace = {
  place: string
  /** 空字串是拿掉 */
  after: string
}

/** 同一個舊字，在不同地方改成的新字 */
export type PortalSplitWord = { now: string; places: PortalSplitPlace[] }

/** 一節的大圖 */
export type PortalBoard = {
  lead?: string
  /** 畫在圖裡的麵包屑，沒有就是這張圖不畫 */
  crumb?: PortalPair
  /** 圖上畫的是誰登入看到的，每一種登入都一樣就沒有 */
  viewer?: string
  /** 列表上下畫兩張：要改的字、改完的樣子 */
  isStacked?: boolean
  shots: PortalShot[]
  /** 圖上每一格要改的字，key 是那一格的代號 */
  lines: Map<string, PortalBoardLine[]>
  /** 圖上每一個點得開的字，照出現的順序 */
  words: PortalBoardWord[]
}

/** 細節裡點得開的一個字：這裡寫的舊字與新字，點了開的是哪一個字 */
export type PortalDetailWord = {
  now: string
  after: string
  word: PortalBoardWord
  /** 規格表的哪一列，參照跳過來用 */
  row: string
  /** 手機版存的另一筆 */
  isPhone?: boolean
}

/** 圖上看不到的一個地方，與那裡要改的字 */
export type PortalDetailPlace = { place: string; words: PortalDetailWord[] }

/** 動手前先看的一件事，words 是哪幾個字，整節的事是空的 */
export type PortalStop = PortalWait & { words: string[] }

/** 最後才改的一筆，places 是要先換好的地方 */
export type PortalOrder = { now: string; after: string; places: string[] }

/** 同一種改法的有幾筆、在改字清單的哪幾節 */
export type PortalFileGroup = {
  way: PortalWordWay
  count: number
  targets: SpecRefTarget[]
}

/** 一節裡圖上看不到的細節，空的就是沒有 */
export type PortalDetail = {
  stops: PortalStop[]
  /** 不只換字的，整節的事沒有 word */
  mores: { word?: PortalDetailWord; text: string }[]
  /** 圖是表單或彈窗，沒有畫到的麵包屑 */
  crumb?: PortalDetailWord
  /** 圖上看不到的字：下拉的選項、點了才開的彈窗 */
  places: PortalDetailPlace[]
  /** 手機版不一樣的字 */
  phones: PortalDetailPlace[]
  /** 圖上沒畫、不寫會做錯的 */
  unseen: string[]
  /** 新字容易看錯的，格子裡放的是什麼 */
  contents: string[]
  orders: PortalOrder[]
  files: PortalFileGroup[]
  /** 圖上看不到的字總共幾個 */
  hiddenCount: number
}
