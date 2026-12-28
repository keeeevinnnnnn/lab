import type { TrackKey } from "../../../tracks"

/**
 * 畫面上會動的東西：
 * board → 看板，整塊
 * figure → 看板上的角色
 * glow → 看板金額後面的光
 * panel → 入口，整塊
 * button → 領取全部的按鈕
 * mask → 窗後面的壓暗
 * panelLight → 壓暗，只留入口亮著
 * topLight → 壓暗，只留看板與入口亮著
 * window → 整個窗
 * picture → 窗的圖，金額不算在內
 * amount → 窗裡的金額，整組
 * won → YOU HAVE WON!
 * shine → 掃過 YOU HAVE WON! 的光
 * confirm → CONFIRM
 * total → 看板的今日已領
 * unclaimed → 入口的待領金額
 * toast → 沒領到的提示
 **/
export type ClaimAllPart =
  | "board"
  | "figure"
  | "glow"
  | "panel"
  | "button"
  | "mask"
  | "panelLight"
  | "topLight"
  | "window"
  | "picture"
  | "amount"
  | "won"
  | "shine"
  | "confirm"
  | "total"
  | "unclaimed"
  | "toast"

/**
 * 一樣東西的時間表，沒寫到的就是不動：
 * opacity → 不透明度
 * x、y → 位移，寬 390 時的 px
 * scale → 大小
 * wide、tall → 大小之外，寬、高再各乘多少
 * wipe → 從左邊露出多少
 * row → 金額跑到第幾格；窗裡的字是停在哪個數字
 **/
export type ClaimAllMotion = Partial<
  Record<
    "opacity" | "x" | "y" | "scale" | "wide" | "tall" | "wipe" | "row",
    TrackKey[]
  >
>

/** 畫面上每一樣東西的時間表（ms，從按下領取全部算起） */
export type ClaimAllScene = {
  /** 每一樣東西各自怎麼動 */
  parts: Partial<Record<ClaimAllPart, ClaimAllMotion>>
  /** 窗的圖從上面、下面各藏掉多少（px），沒有就是整張都在 */
  cut?: { top: TrackKey[]; bottom: TrackKey[] }
  /** 入口待領金額的每一個字，由左到右 */
  digits?: ClaimAllMotion[]
  /** 窗裡金額的每一個字，由左到右 */
  chars?: ClaimAllMotion[]
  /** 窗裡的等級標籤，由左到右；沒寫就不出現 */
  levels?: ClaimAllMotion[]
  /** 入口的按鈕換成已領取：0 是還沒，1 是換好 */
  done?: TrackKey[]
  /** 三張任務卡，由上到下；done 是換成已領 */
  cards?: (ClaimAllMotion & { done?: TrackKey[] })[]
}

/** 按下領取全部之後的完整時間表 & 重要的時刻 */
export type ClaimAllPlan = ClaimAllScene & {
  /** 看得到完整金額的時刻，沒領到就沒有 */
  readAt?: number
  /** 可以按 CONFIRM 的時刻，沒領到就沒有 */
  confirmAt?: number
  /** 按下 CONFIRM 的時刻；沒領到是跳提示的時刻 */
  closeAt: number
  /** 看板是新的金額的時刻，沒領到就沒有 */
  creditAt?: number
  /** 可以接著開下一個窗的時刻，沒領到就沒有 */
  nextAt?: number
  /** 全部播完 */
  endAt: number
}
