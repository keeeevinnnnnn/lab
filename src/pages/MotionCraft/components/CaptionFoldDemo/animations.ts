import type { TargetAndTransition } from "framer-motion"

/**
 * 圖卡在裁切框裡，按壓只往內縮。
 * 圖卡列滑動 0.5 秒、說明收起 0.18 秒與展開 0.45 秒寫在樣式檔，用 CSS 過渡播
 */
export const CAPTION_FOLD_CARD_TAP: TargetAndTransition = { scale: 0.96 }
