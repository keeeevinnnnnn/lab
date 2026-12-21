import type { PreviewControl, PreviewControlGroup, PreviewTrack } from "./types"
import { cloneDeep, get, set } from "lodash"
import type { CSSProperties } from "react"

/** 進場那一組的名字：只播一次、沒有開關、滑桿放手後整段重播 */
export const PREVIEW_INTRO_GROUP = "intro"
/** 三欄並排的最小視窗寬度（px），跟樣式檔的斷點同值 */
export const PREVIEW_WIDE_WIDTH = 1200

/** 播放倍率 */
export const PREVIEW_RATE_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "1×" },
  { value: 0.5, label: "0.5×" },
  { value: 0.25, label: "0.25×" },
  { value: 0.1, label: "0.1×" },
]

/** 貼上參數那格的兩種固定提示 */
export const PREVIEW_PASTE_GUIDE =
  "分享調好的效果：點「複製參數」→ 把文字傳給對方 → 對方貼到上面這格。"
export const PREVIEW_PASTE_EMPTY =
  "沒有認到可用的參數。請貼上從「複製參數」得到的整段文字。"

/** 貼上那格下方的提示：還沒貼 → 用法；沒認到 → 提醒；認到 → 套用了幾項 */
export const getPreviewPasteHint = (applied: number | null) => {
  if (applied === null) return PREVIEW_PASTE_GUIDE
  if (!applied) return PREVIEW_PASTE_EMPTY
  return `已套用 ${applied} 項，畫面已重播。數字變黑的是與預設不同的。`
}

/** 時間軸軌道列高（px），跟樣式檔同值 */
export const PREVIEW_TIMELINE_ROW_HEIGHT = 28

/** 時間軸刻度：每 2 秒一個數字 */
export const getPreviewTimelineTicks = (windowMs: number) =>
  Array.from({ length: windowMs / 2000 }, (_, i) => i * 2000)

/** 時間軸格線：每 1 秒一條 */
export const getPreviewTimelineGrid = (windowMs: number) =>
  Array.from({ length: windowMs / 1000 + 1 }, (_, i) => i * 1000)

/** 毫秒 → 在時間軸上的橫向位置 */
export const getPreviewTimelineLeft = (ms: number, windowMs: number) =>
  `${(Math.min(Math.max(ms, 0), windowMs) / windowMs) * 100}%`

/** 滑桿左側已走過的那一段塗黑到哪 */
export const getPreviewFillStyle = (
  value: number,
  control: PreviewControl,
): CSSProperties & { "--fill": string } => ({
  "--fill": `${((value - control.min) / (control.max - control.min)) * 100}%`,
})

/** 單位前面要空一格的 */
const SPACED_UNITS = ["ms", "px/s", "週期"]

/** 讀某根滑桿目前的值 */
export const readPreviewValue = (
  config: object,
  control: PreviewControl,
): number => get(config, control.path)

/** 改某根滑桿的值 → 回傳新的參數物件 */
export const writePreviewValue = <Config extends object>(
  config: Config,
  control: PreviewControl,
  value: number,
): Config => set(cloneDeep(config), control.path, value)

/** 滑桿右側的讀數：數值 & 單位 */
export const formatPreviewValue = (value: number, unit: string) =>
  `${value}${SPACED_UNITS.includes(unit) ? " " : ""}${unit}`

/**
 * 把目前所有滑桿的值寫成一段文字，一行一個「路徑: 數值」，組與組之間空一行。
 * 用在「複製參數」，貼回貼上那格可以還原（parsePreviewConfigText）
 */
export const formatPreviewConfigText = (
  groups: PreviewControlGroup[],
  config: object,
) =>
  groups
    .map((group) =>
      group.controls
        .map(
          (control) =>
            `${control.path}: ${readPreviewValue(config, control)}  // ${control.label}（${control.unit}）`,
        )
        .join("\n"),
    )
    .join("\n\n")

/**
 * 把「複製參數」得到的文字讀回來 → 回傳套用後的參數物件與套用了幾項。
 * 用在貼上參數那格
 * - 只認面板上有滑桿的路徑，認不得的行略過
 * - 數值超出滑桿範圍會夾回範圍內
 */
export const parsePreviewConfigText = <Config extends object>(
  groups: PreviewControlGroup[],
  config: Config,
  text: string,
): { config: Config; applied: number } => {
  const controls = groups.flatMap((group) => group.controls)
  let next = config
  let applied = 0
  for (const line of text.split("\n")) {
    const match = line.match(/^\s*([\w.]+)\s*[:=]\s*(-?\d+(?:\.\d+)?)/)
    const control = controls.find((c) => c.path === match?.[1])
    if (!match || !control) continue
    const value = Math.min(control.max, Math.max(control.min, Number(match[2])))
    next = writePreviewValue(next, control, value)
    applied += 1
  }
  return { config: next, applied }
}

/** 時間表欄與欄之間的全形空格 */
const GAP = "　"

/** 毫秒 → 兩位小數的秒 */
export const formatPreviewSeconds = (ms: number) => (ms / 1000).toFixed(2)

/**
 * 時間表：把軌道列成純文字，進場逐段列「起 → 訖 名稱（曲線）」，循環各一句。
 * 用在參數面板最下面的時間表與「複製時間表」
 * - introEnd 有值時，在循環那一段前面多列一行「進場結束」
 */
export const formatPreviewTimeTable = (
  tracks: PreviewTrack[],
  introEnd?: number,
) => {
  const lines: string[] = []
  for (const track of tracks) {
    if (track.group && track.text && introEnd !== undefined)
      lines.push(
        [formatPreviewSeconds(introEnd), "進場結束，之後只剩循環"].join(GAP),
      )
    if (track.group) lines.push(`${lines.length ? "\n" : ""}【${track.group}】`)
    if (track.text) {
      lines.push([track.name, track.text].join(GAP))
      continue
    }
    track.segs.forEach(([start, end], i) => {
      const no = track.segs.length > 1 ? ` ${i + 1}` : ""
      lines.push(
        [
          `${formatPreviewSeconds(start)} → ${formatPreviewSeconds(end)}`,
          `${track.name}${no}`,
          `（${track.ease}）`,
        ].join(GAP),
      )
    })
  }
  return lines.join("\n")
}

/**
 * 場景的縮放比例：三欄時跟著視窗高度，單欄時跟著視窗寬度，最大 1。
 * 扣掉的數字是畫面卡的卡頭、外框與上下留白
 */
export const getPreviewStageScale = (width: number, height: number) =>
  window.innerWidth >= PREVIEW_WIDE_WIDTH
    ? Math.min((window.innerHeight - 118) / height, 1)
    : Math.min((window.innerWidth - 58) / width, 1)
