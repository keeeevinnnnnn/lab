/**
 * 已用掉的一筆的狀態：
 * pending → 券送出了，充值還沒有結果
 * success → 入帳成功，獎金已發
 * failed → 券用掉了但沒領到獎
 */
export type DailySpecUsedStatus = "pending" | "success" | "failed"

/**
 * 清單上一筆的狀態：
 * next → 現在輪到的這一筆
 * locked → 還沒輪到
 * 其餘 → 已用掉，見 DailySpecUsedStatus
 */
export type DailySpecStatus = "next" | "locked" | DailySpecUsedStatus

/**
 * 玩家看不看得到活動：
 * ok → 已登入、符合參與條件、今天有配置獎勵
 * guest → 未登入
 * ineligible → 不符合參與條件
 * noReward → 不發獎日
 */
export type DailySpecGate = "ok" | "guest" | "ineligible" | "noReward"

/** 示意畫面的狀態 */
export type DailySpecState = {
  /** 玩家看不看得到活動 */
  gate: DailySpecGate
  /** 今天已用掉的每一筆，照先後順序 */
  used: DailySpecUsedStatus[]
}

/**
 * 情境：
 * fresh → 今天還沒存
 * submitted → 勾券送出一筆
 * success → 入帳成功
 * failed → 沒領到獎
 * done → 今天全部用完
 * guest → 未登入
 * ineligible → 不符合參與條件
 * noReward → 不發獎日
 */
export type DailySpecSceneKey =
  | "fresh"
  | "submitted"
  | "success"
  | "failed"
  | "done"
  | "guest"
  | "ineligible"
  | "noReward"

/** 一筆存款的獎勵配置 */
export type DailySpecDeposit = {
  /** 第幾筆 */
  no: number
  /** 英文序數 */
  ordinal: string
  /** 獎勵百分比 */
  percent: number
  /** 獎金上限 */
  maxBonus: number
  /** 實際發出的獎金 */
  bonus: number
}

/** 清單上的一筆 */
export type DailySpecRow = DailySpecDeposit & { status: DailySpecStatus }

/**
 * 總覽表一格的記號：
 * on → 看得到
 * off → 看不到
 * unknown → 規格沒有寫明
 */
export type DailySpecMark = "on" | "off" | "unknown"

/** 一天裡的一個步驟 */
export type DailySpecStep = {
  label: string
  /** 這一步對應的畫面 */
  scene: DailySpecSceneKey
  lines: string[]
  /** 這條規則的調整來由 */
  note?: string
}

/**
 * 規格內容的一塊，文字裡的 [[4.3.5]] 是參照：
 * text → 一段話
 * notes → 幾條補充
 * conditions → 要全部滿足的條件
 * table → 規則表，帶 scene 的列可以點了看畫面
 * matrix → 總覽表：情況 × 元素
 * template → 文案模板，{名稱} 是變數
 * statuses → 清單狀態的圖例
 * steps → 照先後順序走的步驟
 */
export type DailySpecBlock =
  | { type: "text"; text: string }
  | { type: "notes"; items: string[] }
  | { type: "conditions"; lead: string; items: string[] }
  | {
      type: "table"
      head: string[]
      rows: { cells: string[]; scene?: DailySpecSceneKey; note?: string }[]
    }
  | {
      type: "matrix"
      head: string[]
      rows: {
        label: string
        scene?: DailySpecSceneKey
        /** 記號、結果、補充 */
        cells: [DailySpecMark, string, string?][]
      }[]
    }
  | {
      type: "template"
      lead: string
      lines: string[]
      vars: { names: string[]; text: string }[]
      example: string
      foot?: string
    }
  | {
      type: "statuses"
      items: { status: DailySpecStatus; when: string; look: string }[]
    }
  | { type: "steps"; items: DailySpecStep[] }

/** 規格的一個小節 */
export type DailySpecItem = {
  /** 小節編號 */
  no: string
  title: string
  /** 第一期已上線、本期不變動 */
  isLegacy?: boolean
  blocks: DailySpecBlock[]
}

/** 規格的一個章節 */
export type DailySpecSection = {
  /** 章節編號 */
  no: string
  title: string
  /** 章節名稱下的小字 */
  change: string
  summary: string
  items: DailySpecItem[]
}
