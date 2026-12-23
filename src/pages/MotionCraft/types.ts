/**
 * demo 分類：
 * feedback → 互動回饋
 * principle → 動畫原理
 * list → 列表與表格
 * flow → 狀態與流程
 **/
export type DemoCategory = "feedback" | "principle" | "list" | "flow"

/**
 * 懸底按鈕的做法：
 * bar → 實心底欄，內容只在底欄上方捲動
 * fade → 半透明漸層底欄，蓋在內容上
 * glass → 只有毛玻璃按鈕，內容從按鈕後面滑過
 * glassUp → 毛玻璃按鈕，往下看時收起、往回滑才出現
 * inline → 頁面裡本來就有一顆，它滑出畫面後懸底的才出現
 **/
export type StickyCtaVariant = "bar" | "fade" | "glass" | "glassUp" | "inline"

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
