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
