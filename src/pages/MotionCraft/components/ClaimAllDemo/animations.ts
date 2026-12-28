import {
  createTrackPlayer,
  type TrackKey,
  type TrackPlayer,
} from "../../tracks"
import { CLAIM_ALL_ROWS } from "./constants"
import type {
  ClaimAllMotion,
  ClaimAllPart,
  ClaimAllPlan,
  ClaimAllScene,
} from "./plans/types"

/** 每一樣東西在畫面上是哪一個元素 */
// prettier-ignore
const PARTS: { part: ClaimAllPart; selector: string }[] = [
  { part: "board", selector: ".claimPhone-board" },
  { part: "figure", selector: ".claimPhone-figure" },
  { part: "glow", selector: ".claimPhone-glow" },
  { part: "panel", selector: ".claimPhone-panel" },
  { part: "mask", selector: ".claimPhone-mask" },
  { part: "panelLight", selector: ".claimPhone-light--panel" },
  { part: "topLight", selector: ".claimPhone-light--top" },
  { part: "window", selector: ".claimPhone-window" },
  { part: "picture", selector: ".claimPhone-picture" },
  { part: "amount", selector: ".claimPhone-glyphs" },
  { part: "won", selector: ".claimPhone-won" },
  { part: "shine", selector: ".claimPhone-shine" },
  { part: "confirm", selector: ".claimPhone-confirmWrap" },
  { part: "total", selector: ".claimPhone-total" },
  { part: "unclaimed", selector: ".claimPhone-unclaimed" },
  { part: "toast", selector: ".claimPhone-toast" },
]

/** 一個數字的長條由上到下有幾格：0 到 9，最後再一格 0 */
const DIGIT_ROWS = 11
/** 沒寫到的軌道：不移動、原本大小 */
const STILL: TrackKey[] = [[0, 0]]
const FULL: TrackKey[] = [[0, 1]]

/** 讓一樣東西照時間表動，有寫到的才建立 */
const playMotion = (
  play: TrackPlayer,
  selector: string,
  { opacity, wipe, row, ...motion }: ClaimAllMotion,
  unit: number,
) => {
  const {
    x = STILL,
    y = STILL,
    scale = FULL,
    wide = FULL,
    tall = FULL,
  } = motion
  if (opacity) play(selector, { opacity }, (value) => value)
  if (Object.values(motion).some(Boolean))
    play(selector, { x, y, scale, wide, tall }, (value) => ({
      transform: `translate(${value.x * unit}px, ${value.y * unit}px) scale(${value.scale * value.wide}, ${value.scale * value.tall})`,
    }))
  if (wipe)
    play(selector, { wipe }, (value) => ({
      clipPath: `inset(0 ${100 * (1 - value.wipe)}% 0 0)`,
    }))
  // 看板 & 入口會跑的金額
  if (row)
    play(`${selector} .claimPhone-strip`, { row }, (value) => ({
      transform: `translateY(${(-100 * value.row) / CLAIM_ALL_ROWS}%)`,
    }))
}

/** 換成領完的樣子：新的先疊上去，疊滿了才把舊的按鈕拿掉，中間不會透出底下 */
const playDone = (
  play: TrackPlayer,
  { oldOne, newOne }: { oldOne: string; newOne: string },
  done: TrackKey[],
  opacity = FULL,
) => {
  play(newOne, { done }, (value) => ({ opacity: value.done }))
  play(oldOne, { done, opacity }, (value) => ({
    opacity: value.done < 1 ? value.opacity : 0,
  }))
}

/** 窗的圖從上下兩邊藏起來：兩層框各移一邊，圖往反方向移，看起來留在原地 */
const playCut = (
  play: TrackPlayer,
  { top, bottom }: NonNullable<ClaimAllScene["cut"]>,
  unit: number,
) => {
  play(".claimPhone-cut", { top }, (value) => ({
    transform: `translateY(${value.top * unit}px)`,
  }))
  play(".claimPhone-cutInner", { top, bottom }, (value) => ({
    transform: `translateY(${-(value.top + value.bottom) * unit}px)`,
  }))
  play(".claimPhone-art", { bottom }, (value) => ({
    transform: `translateY(${value.bottom * unit}px)`,
  }))
}

/** 按下領取全部之後的整段：開窗 → 金額 → CONFIRM → 關窗入帳 */
export const buildClaimAllScene = (
  plan: ClaimAllPlan,
  stage: HTMLElement,
  track: (animation: Animation) => void,
) => {
  const { parts, cut, digits, chars, levels, done = STILL, cards } = plan
  const { endAt } = plan
  const play = createTrackPlayer({ stage, endAt, track })
  /** 畫面現在一格是幾 px：桌機一格 1px，手機照寬度換算 */
  const unit =
    (stage.querySelector<HTMLElement>(".claimPhone-view")?.offsetWidth ?? 390) /
    390

  PARTS.forEach(({ part, selector }) => {
    const motion = parts[part]
    if (motion) playMotion(play, selector, motion, unit)
  })
  if (cut) playCut(play, cut, unit)
  // 入口的按鈕
  const { opacity, ...button } = parts.button ?? {}
  playMotion(play, ".claimPhone-btnWrap", button, unit)
  playDone(
    play,
    { oldOne: ".claimPhone-btnWrap", newOne: ".claimPhone-btnDone" },
    done,
    opacity,
  )
  // 三張任務卡
  cards?.forEach(({ done = STILL, ...motion }, index) => {
    const card = `.claimPhone-cards > :nth-child(${index + 1})`
    playMotion(play, card, motion, unit)
    playDone(
      play,
      {
        oldOne: `${card} .taskCard-btn`,
        newOne: `${card} .taskCard-opened, ${card} .taskCard-shade`,
      },
      done,
    )
  })
  // 入口待領金額的每一個字
  digits?.forEach((motion, index) =>
    playMotion(
      play,
      `.claimPhone-unclaimed [data-digit="${index}"]`,
      motion,
      unit,
    ),
  )
  // 窗裡的等級標籤
  levels?.forEach((motion, index) =>
    playMotion(play, `.claimPhone-level--${index + 1}`, motion, unit),
  )
  // 窗裡金額的每一個字
  chars?.forEach(({ row, ...motion }, index) => {
    const selector = `[data-char="${index}"]`
    playMotion(play, selector, motion, unit)
    if (row)
      play(`${selector} .claimPhone-digits`, { row }, (value) => ({
        transform: `translateY(${(-100 * (value.row % 10)) / DIGIT_ROWS}%)`,
      }))
  })
}
