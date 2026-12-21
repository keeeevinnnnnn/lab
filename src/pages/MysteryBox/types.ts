import type { MYSTERY_BOX_DEFAULT_CONFIG } from "./constants"

/** 所有動效的參數 */
export type MysteryBoxConfig = typeof MYSTERY_BOX_DEFAULT_CONFIG

/**
 * 可以單獨開關的循環動效：
 * lights → 燈光氛圍
 * ticker → 中獎播報
 * boxes → 盲盒抖動
 * sweep → 按鈕描邊掃光
 **/
export type MysteryBoxGroup = "lights" | "ticker" | "boxes" | "sweep"
