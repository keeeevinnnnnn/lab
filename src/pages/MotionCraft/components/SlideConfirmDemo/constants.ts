import type { SlideConfirmVariant } from "../../types"

/** 滑到底之後什麼時候算完成 */
// prettier-ignore
export const SLIDE_CONFIRM_OPTIONS: { value: SlideConfirmVariant; label: string; note: string }[] = [
  { value: "pass", label: "A 回來就完成", note: "結果回來、把手也到位了就換成完成，不多等" },
  { value: "floor", label: "B 至少等 0.8 秒", note: "對照用：結果早就回來了，還是等滿 0.8 秒才換" },
]

/** 拖過這個比例放手才算確認 */
export const SLIDE_CONFIRM_PASS = 0.9
/** 甩得夠快時，拖過這個比例也算 */
export const SLIDE_CONFIRM_FLING_PASS = 0.45
/** 甩得夠快的速度（px/s） */
export const SLIDE_CONFIRM_FLING_SPEED = 900
/** 假請求要多久才回來（ms） */
export const SLIDE_CONFIRM_WORK_MS = 200
/** 對照版至少要等多久（ms） */
export const SLIDE_CONFIRM_FLOOR_MS = 800
/** 完成後多久自己復位（ms） */
export const SLIDE_CONFIRM_RESET_MS = 2600

/**
 * 滑動確認的階段：
 * idle → 等著被拖
 * working → 放手了，等結果
 * done → 完成
 * failed → 失敗，把手彈回去
 **/
export type SlideConfirmPhase = "idle" | "working" | "done" | "failed"

/** 各階段軌道上的字 */
export const SLIDE_CONFIRM_TEXT: Record<SlideConfirmPhase, string> = {
  idle: "Slide to redeem",
  working: "Redeeming…",
  done: "Redeemed",
  failed: "Failed, slide again",
}

/** 放手時算不算確認 */
export const isSlideConfirmed = (progress: number, velocity: number) =>
  progress >= SLIDE_CONFIRM_PASS ||
  (velocity > SLIDE_CONFIRM_FLING_SPEED && progress > SLIDE_CONFIRM_FLING_PASS)

/** 等一段時間 */
export const waitSlideConfirm = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms))
