import type { FocusFrameVariant } from "../../types"

/** 取景框跟捲動的先後 */
// prettier-ignore
export const FOCUS_FRAME_OPTIONS: { value: FocusFrameVariant; label: string; note: string }[] = [
  { value: "after", label: "A 先捲再滑", note: "畫面先捲到位，框才從上一塊滑過來" },
  { value: "together", label: "B 邊捲邊滑", note: "對照用：框跟畫面同時動，兩個位移疊在一起" },
]

/** 取景框假頁面的區塊，height 是佔版面的比例 */
// prettier-ignore
export const FOCUS_FRAME_PARTS: { value: number; label: string; height: number }[] = [
  { value: 0, label: "Banner", height: 96 },
  { value: 1, label: "Balance", height: 56 },
  { value: 2, label: "Missions", height: 132 },
  { value: 3, label: "Rewards", height: 80 },
  { value: 4, label: "Rules", height: 148 },
]

/** 取景框的四個角各自在框的哪一邊 */
// prettier-ignore
export const FOCUS_FRAME_CORNERS: { value: string; isRight: boolean; isBottom: boolean }[] = [
  { value: "tl", isRight: false, isBottom: false },
  { value: "tr", isRight: true, isBottom: false },
  { value: "bl", isRight: false, isBottom: true },
  { value: "br", isRight: true, isBottom: true },
]

/** 等捲動停下來的保底時間（ms），瀏覽器沒有捲動結束事件時用 */
export const FOCUS_FRAME_SCROLL_WAIT_MS = 450
