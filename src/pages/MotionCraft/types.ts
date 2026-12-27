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

/**
 * 停留時間畫出來的兩種用法：
 * carousel → 輪播的分段指示條
 * toast → 會自己消失的提示
 **/
export type DwellVariant = "carousel" | "toast"

/**
 * 取景框跟捲動的先後：
 * after → 先捲到位，框才滑過去
 * together → 框跟捲動同時走
 **/
export type FocusFrameVariant = "after" | "together"

/**
 * 逐位滾輪換值時每一位怎麼捲：
 * carry → 照實際進位的次數捲
 * zero → 每一位都從 0 重新捲到新值
 **/
export type PoolRollVariant = "carry" | "zero"

/**
 * 捲動區邊緣漸隱的做法：
 * mask → 內容自己在邊緣淡掉
 * cover → 邊緣蓋一層跟底同色的漸層
 **/
export type ScrollFadeVariant = "mask" | "cover"

/**
 * 翻面底下有沒有影子：
 * shadow → 有影子，跟著翻面變窄再變寬
 * plain → 沒有影子
 **/
export type FlipShadowVariant = "shadow" | "plain"

/**
 * 一項被移走後，後面幾項怎麼補上來：
 * stagger → 離得近的先動，越遠越晚
 * together → 一起動
 **/
export type ShiftStaggerVariant = "stagger" | "together"

/**
 * 追光卡按下去時光團有沒有反應：
 * press → 光團脹大變亮
 * plain → 沒有反應
 **/
export type SpotPressVariant = "press" | "plain"

/**
 * 主體移動時下方說明怎麼換：
 * settle → 一動就收起，停好才展開
 * instant → 跟主體同時換
 **/
export type CaptionFoldVariant = "settle" | "instant"

/**
 * 縮到最小時換面的時長：
 * origin → 0.53 秒，帶一點彈過頭
 * quick → 0.3 秒，不彈過頭
 **/
export type SwapPulseVariant = "origin" | "quick"

/**
 * 送出後的提示怎麼交代結果：
 * one → 同一則從處理中變成結果，失敗留著
 * split → 結果另開一則，失敗也會自己消失
 **/
export type TaskToastVariant = "one" | "split"

/**
 * 重新檢查資格的方式：
 * queue → 一條一條檢查
 * batch → 全部一起檢查、一起出結果
 **/
export type RecheckVariant = "queue" | "batch"

/**
 * 滑到底之後什麼時候算完成：
 * pass → 結果回來且把手到位就完成
 * floor → 另外至少等 0.8 秒
 **/
export type SlideConfirmVariant = "pass" | "floor"

/**
 * 一則通知被滑掉時其餘幾則什麼時候補位：
 * early → 它還在飛就補位
 * late → 等它飛完才補位
 **/
export type NoticeStackVariant = "early" | "late"

/**
 * 膠囊展開成清單時，完成的項目還倒不倒數：
 * hold → 展開期間不倒數
 * run → 照樣倒數
 **/
export type TaskIslandVariant = "hold" | "run"

/**
 * 任務打勾的方式：
 * steps → 框、勾、刪除線有先後
 * instant → 同一刻直接換
 **/
export type TaskCheckVariant = "steps" | "instant"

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
