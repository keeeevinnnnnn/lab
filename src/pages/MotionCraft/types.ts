/**
 * demo 分類：
 * feedback → 互動回饋
 * principle → 動畫原理
 * list → 列表與表格
 * flow → 狀態與流程
 **/
export type DemoCategory = "feedback" | "principle" | "list" | "flow"

/** 假排行榜一列 */
export type MockRankRow = {
  /** 名次 */
  rank: number
  /** 帳號 */
  account: string
  /** 有效投注額 */
  bet: number
  /** 獎勵 */
  reward: string
}
