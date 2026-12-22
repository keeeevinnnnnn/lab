import type { ReportColor } from "../../types"

/** 一條序列 */
export type ChartSeries = {
  /** 名稱 */
  n: string
  /** 顏色 */
  k?: ReportColor
  /** 每一期的值，沒有資料是 null */
  v: (number | null)[]
  /** 第幾期是推算出來的 */
  d?: number[]
}

/** 直條圖與折線圖共用的設定 */
type ChartAxisBase = {
  /** 每一期的名稱 */
  cats: string[]
  series: ChartSeries[]
  /** 小數位，預設 1 */
  dec?: number
  /** 數字後面加 % */
  pct?: boolean
  /** 圖高 */
  h?: number
  /** 推算值在這張圖的叫法，預設「推算」 */
  dt?: string
  /** 資料表第一欄的名稱，預設「期间」 */
  cat?: string
  /** 每一期滑鼠停留時多帶的一句 */
  tips?: (string | null)[]
  /** 縱軸的下限與上限，不給就照資料取整 */
  min?: number
  max?: number
}

/** 直條圖 */
export type VBarSpec = ChartAxisBase & {
  type: "vbar"
  /** 同一期的各序列疊成一根 */
  stack?: boolean
  /** 柱頂要不要標數字，不給就照序列多寡決定 */
  lab?: boolean
  /** 某幾期柱頂上方的標記 */
  flags?: Record<number, string>
}

/** 折線圖 */
export type LineSpec = ChartAxisBase & {
  type: "line"
  /** 線的末端要不要標名稱與數字，預設要 */
  end?: boolean
  /** 在起點、最高、最低標數字 */
  ptl?: boolean
  /** 縱軸刻度的間隔，跟 min、max 一起給 */
  step?: number
  /** 右邊留給末端標註的寬度 */
  rm?: number
  /** 一段區間帶 */
  band?: { lo: number; hi: number; n: string }
  /** 參考線 */
  refs?: { v: number; n: string; below?: boolean }[]
}

/** 橫條圖 */
export type HBarSpec = {
  type: "hbar"
  rows: {
    /** 名稱 */
    l: string
    /** 名稱下的小字 */
    sub?: string
    v: number
    k?: ReportColor
    /** 這一列是推算出來的 */
    d?: boolean
    /** 不照數字格式，直接顯示這段字 */
    txt?: string
    /** 滑鼠停留時多帶的一句 */
    tip?: string
  }[]
  dec?: number
  pct?: boolean
  /** 橫軸的上限 */
  max?: number
  /** 數值的名稱 */
  unit?: string
  /** 數字帶正負號並標漲跌色 */
  sign?: boolean
  /** 整張圖的顏色 */
  k?: ReportColor
  /** 圖例 */
  lgd?: { k: ReportColor; n: string }[]
  /** 資料表前兩欄的名稱 */
  hl0?: string
  hl1?: string
}

/** 佔比條 */
export type SegSpec = {
  type: "seg"
  rows: {
    l: string
    parts: {
      n: string
      k: ReportColor
      v: number
      /** 這一段是推算出來的 */
      d?: boolean
      tip?: string
    }[]
  }[]
  dec?: number
  /** 數字後面的單位 */
  unit?: string
}

/**
 * 一張圖：
 * vbar → 直條
 * line → 折線
 * hbar → 橫條
 * seg → 佔比條
 */
export type ChartSpec = VBarSpec | LineSpec | HBarSpec | SegSpec

/** 圖例的一項 */
export type ChartLegendItem = {
  n: string
  /**
   * 色塊的樣子：
   * box → 方塊
   * line → 短線
   * hatch → 斜紋
   * hollow → 空心點
   */
  shape: "box" | "line" | "hatch" | "hollow"
  k?: ReportColor
}

/** 滑鼠停留提示裡的一列 */
export type ChartTipRow = {
  k?: ReportColor
  name: string
  value: string
  /** 數字後面的註記，例如推算 */
  mark?: string
}
