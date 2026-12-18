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

/** 參數面板上的一根滑桿 */
export type MysteryBoxControl = {
  /** 名稱 */
  label: string
  /** 在參數物件裡的位置，例：intro.deviceStagger */
  path: string
  /** 最小值 */
  min: number
  /** 最大值 */
  max: number
  /** 每格 */
  step: number
  /** 單位 */
  unit: string
}

/** 參數面板上的一張卡，進場那張沒有開關 */
export type MysteryBoxControlGroup = {
  /** 對應哪一組動效 */
  value: MysteryBoxGroup | "intro"
  /** 卡片標題 */
  title: string
  /** 一句話說明 */
  desc: string
  /** 這張卡的滑桿 */
  controls: MysteryBoxControl[]
}

/** 時間軸上的一段：起、訖（ms）、畫在第幾條細軌 */
export type MysteryBoxSegment = [start: number, end: number, lane?: number]

/** 時間軸的一條軌道 */
export type MysteryBoxTrack = {
  /** 階段名，有值就在這條軌道上方畫一行分組標題 */
  group?: string
  /** 對應哪一組循環動效，關掉時整條變淡 */
  key?: MysteryBoxGroup
  /** 軌道名 */
  name: string
  /** 曲線說明，時間表逐段列出時用 */
  ease?: string
  /** 一直在播的動效，畫成淺色 */
  soft?: boolean
  /** 在動的區間 */
  segs: MysteryBoxSegment[]
  /** 循環動效在時間表裡的一句話說明 */
  text?: string
}
