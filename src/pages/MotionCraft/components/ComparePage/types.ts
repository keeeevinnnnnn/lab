import type { ComponentType } from "react"

/** 一種做法 */
export type CompareWay = {
  /** 網址上的名字 */
  value: string
  /** 名稱 */
  label: string
  /** 怎麼動，一句話 */
  desc: string
  /** 挑的時候要知道的，像好在哪、代價是什麼；每一種做法列同樣的幾項 */
  points: { label: string; text: string }[]
  /** 我們建議的 */
  isSuggested?: boolean
}

/** 說明裡要換掉的那幾句 */
export type CompareNote = Partial<Pick<CompareWay, "desc" | "points">>

/** 一組條件，換了每一種做法都跟著變 */
export type CompareCondition = {
  /** 網址上的參數名 */
  key: string
  /** 組名 */
  label: string
  /** 可以選的，第一個是預設 */
  options: { value: string; label: string }[]
}

/** 每一組條件目前選了什麼 */
export type CompareAsk = Record<string, string>

/** 目前看哪一種做法、什麼條件 */
export type CompareConfig = { way: string; ask: CompareAsk }

/** 一個重要的時刻 */
export type CompareMark = {
  /** 第幾毫秒 */
  ms: number
  /** 發生什麼事 */
  label: string
  /** 字寫在線的哪一邊，那一邊放不下會自己換 */
  side: "left" | "right"
  /** 比較不重要：位置先給別的時刻，放不下就寫到拖桿下面 */
  isMinor?: boolean
}

/** 一種做法在目前條件下的時間 */
export type CompareTiming = {
  /** 全部播完（ms） */
  endMs: number
  /** 最看得出這一種跟別種不同的那一刻（ms） */
  poseMs: number
  /** 小格名稱下面那一行 */
  summary: string
  /** 要注意的地方 */
  warning?: string
  /** 重要的時刻，照先後排 */
  marks: CompareMark[]
}

/** 操作說明的一項：按哪幾顆鍵會怎樣 */
export type CompareHowTo = {
  /** 要按的鍵 */
  keys: {
    /** 鍵盤事件上的名字 */
    value: string
    /** 鍵帽上的字；有圖的只給讀屏 */
    label: string
    /** 鍵帽上的圖，16 × 16 的路徑 */
    icon?: string
  }[]
  /** 會怎樣 */
  text: string
}

/** 被比較的畫面：大的 390 × 600，小的 200 × 143.33，放大縮小由外殼處理 */
export type CompareSceneProps = {
  /** 每一組條件目前選了什麼，畫面上的內容要跟著換才用得到 */
  ask: CompareAsk
  /** 小格 */
  isMini?: boolean
  /** 按畫面上的按鈕 → 從頭播，不給就不能按 */
  onPlay?: () => void
}

/** 建立一個畫面的動畫時需要的東西 */
export type CompareBuildContext = CompareConfig & {
  /** 畫面的根元素 */
  stage: HTMLElement
  /** 登記動畫 */
  track: (animation: Animation) => void
}

/** 對照頁要的內容，換一份就是另一件的對照頁 */
export type ComparePageProps = {
  /** 哪一件 */
  name: string
  /** 幾種做法 */
  ways: CompareWay[]
  /** 可以換的條件 */
  conditions: CompareCondition[]
  /** 被比較的畫面 */
  Scene: ComponentType<CompareSceneProps>
  /** 某一種做法在目前條件下的時間 */
  getTiming: (config: CompareConfig) => CompareTiming
  /** 某一種做法的完整時間表，給開發看的文字 */
  getDevText: (config: CompareConfig) => string
  /** 換了條件，說明裡哪幾句要換掉；沒給就是每一種條件都看同一份 */
  getNote?: (config: CompareConfig) => CompareNote | undefined
  /** 在一個畫面上建立某一種做法的所有動畫 */
  build: (context: CompareBuildContext) => void
}
