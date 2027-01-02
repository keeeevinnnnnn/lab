import type {
  SpecContextValue,
  SpecItem,
  SpecSection,
} from "@/components/SpecPage/types"
import type { ReactNode } from "react"

/** 規格內容每一頁共用、不跟著示意畫面變的那幾樣 */
export type SpecDeckShared = Pick<
  SpecContextValue,
  "onJump" | "localRefs" | "index" | "renderBoard" | "renderPeek"
>

/** 先別動的一件事 */
export type SpecDeckHold = {
  /** 哪一件 */
  text: string
  /** 在等誰、等什麼，好幾個用頓號隔開 */
  who: string
  /** 點了打開哪一節 */
  go: string
  /** 卡到哪幾章，那幾章標琥珀點 */
  chapters: string[]
}

/** 首頁要寫的幾句：前三樣要給，其餘沒給就照規格內容自己排 */
export type SpecDeckBrief = {
  /** 哪個產品 */
  name: string
  /** 這份規格在談什麼 */
  sub: string
  /** 一句話講完這個需求，中間放一個逗號就分成兩行 */
  headline: string
  /** 現在就能開工的：鈕上的字 & 打開哪一節；沒給就是「從第一章開始」 */
  ready?: { text: string; go: string }
  /** 先別動的幾件 */
  holds?: SpecDeckHold[]
  /** 章節怎麼分類，沒給就照每一章的 group */
  zones?: { title: string; chapters: string[] }[]
  /** 每一章改完會怎樣，key 是章號；沒給就用那一章的 change */
  changes?: Record<string, string>
  /** 一打開的大畫面放哪一章，沒給就挑第一章有畫面的 */
  cover?: string
}

/** 大畫面上放的一張：某一節的縮圖，或某個情境的示意畫面 */
export type SpecDeckShot = { board: string } | { scene: string }

/** 首頁清單的一章 */
export type SpecDeckChapter = {
  no: string
  title: string
  /** 改完會怎樣 */
  change: string
  items: { no: string; title: string }[]
  /** 先別動：在等誰，沒有就是可以動手 */
  stop?: string
  /** 整章要回答時有幾題，其他章是 0 */
  asks: number
  shots: SpecDeckShot[]
  /** 內容的前幾列，沒有畫面時放在大畫面上 */
  rows: string[][]
}

/** 首頁清單的一類 */
export type SpecDeckZone = { title: string; chapters: SpecDeckChapter[] }

/** 打開後的一頁：一節，加上跟在它後面、收著的舊規則 */
export type SpecDeckPage = {
  section: SpecSection
  item: SpecItem
  more: SpecItem[]
}

/** 一個字出現的地方 */
export type SpecDeckSpot = {
  /** 哪一節 */
  no: string
  title: string
  now: string
  after: string
  /** 在畫面的哪裡 */
  place: string
  /** 圖上沒有畫到的寫在哪裡看得到，例「手機版」 */
  off?: string
}

/** 找字用的一組：同一個新字，舊的叫什麼、出現在哪幾節 */
export type SpecDeckWord = {
  after: string
  nows: string[]
  spots: SpecDeckSpot[]
}

/** 某幾節的縮圖，放在首頁的大畫面與底部的小節卡上 */
export type SpecDeckThumb = {
  /** 那一節的縮圖照多寬（px）畫，沒有縮圖就沒有 */
  getWidth: (no: string) => number | undefined
  /** 畫出來，isDone 是改完的樣子 */
  render: (no: string, isDone: boolean) => ReactNode
}

/** 換字的規格才有：可以找的字 */
export type SpecDeckWords = {
  list: SpecDeckWord[]
  /** 那個字在打開後那一頁的哪裡，圖上沒有就是空的 */
  findSpots: (stage: HTMLElement, spot: SpecDeckSpot) => HTMLElement[]
}

/** 大圖有兩面可以換著看時用的 */
export type SpecDeckFlip = {
  /** 換到另一面 */
  onToggle: () => void
  /** 回到第一面 */
  onReset: () => void
}
