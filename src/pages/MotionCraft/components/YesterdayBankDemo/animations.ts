import {
  createTrackPlayer,
  TRACK_EASE,
  type TrackKey,
  type TrackPlayer,
} from "../../tracks"
import type {
  YesterdayMotion,
  YesterdayPlan,
} from "../YesterdayClaimDemo/plans/types"
import { BANK_CURVE } from "./plans"
import type { TargetAndTransition } from "framer-motion"

const { step, quadOut, quadIn } = TRACK_EASE
const { arc, sway } = BANK_CURVE

/** 按鈕按住的時候：往內縮，放開接著變暗 */
export const BANK_BTN_TAP: TargetAndTransition = {
  scale: 0.96,
  transition: { duration: 0.1, ease: "easeOut" },
}

/**
 * 數字跳進小豬的節奏：
 * ms → 一個數字從起跳到進去多久
 * lagMs → 最後一個數字比第一個晚多久起跳，幾位數都一樣
 * top → 跳到最高時離原位多高（px）、多大、走了整段的幾成
 * hideAt → 走到幾成換到小豬後面，那時整個字都比豬背高
 * slot → 投幣口在金額框裡的左右位置、進去之後離原位多高（px）、多大
 **/
const FEED = {
  ms: 270,
  lagMs: 250,
  top: { y: -134, scale: 0.6, at: 0.52 },
  hideAt: 0.6,
  slot: { x: 157, y: -56, scale: 0.34 },
}

/** 不在窗裡、在手機那一層的部分 */
const PHONE_PARTS = ["mask", "dialog", "toast"]
/** 沒寫到的軌道：不移動、原本大小 */
const STILL: TrackKey[] = [[0, 0]]
const FULL: TrackKey[] = [[0, 1]]

/** 讓一樣東西照時間表動，有寫到的才建立 */
const playMotion = (
  play: TrackPlayer,
  part: string,
  { opacity, ...motion }: YesterdayMotion,
  unit: number,
) => {
  const selector = `.bank${PHONE_PARTS.includes(part) ? "Phone" : "Window"}-${part}`
  if (opacity) play(selector, { opacity }, (value) => value)
  if (!Object.values(motion).some(Boolean)) return
  const { x = STILL, y = STILL, tilt = STILL } = motion
  const { scale = FULL, scaleX = FULL, scaleY = FULL } = motion
  play(selector, { x, y, tilt, scale, scaleX, scaleY }, (value) => ({
    transform: [
      `translate(${value.x * unit}px, ${value.y * unit}px)`,
      `rotate(${value.tilt}deg)`,
      `scale(${value.scale * value.scaleX}, ${value.scale * value.scaleY})`,
    ].join(" "),
  }))
}

/** 金額的每一個字離投幣口多遠（px） */
const getLetterGaps = (stage: HTMLElement, unit: number) =>
  [
    ...stage.querySelectorAll<HTMLElement>(
      ".bankWindow-amount .bankWindow-letter",
    ),
  ].map(
    ({ offsetLeft, offsetWidth }) =>
      FEED.slot.x * unit - offsetLeft - offsetWidth / 2,
  )

/** 數字從最靠近投幣口的開始，一個一個往上跳、掉進小豬 */
const playFeed = (play: TrackPlayer, gaps: number[], unit: number) => {
  const { ms, lagMs, top, hideAt, slot } = FEED
  const order = gaps
    .map((_, index) => index)
    .sort((a, b) => Math.abs(gaps[a]) - Math.abs(gaps[b]))
  order.forEach((index, turn) => {
    const gap = gaps[index]
    const letter = `.bankWindow-letter:nth-child(${index + 1})`
    const from = (lagMs * turn) / Math.max(1, gaps.length - 1)
    const [topAt, swapAt] = [from + ms * top.at, from + ms * hideAt]
    // 橫的走得比直的晚，每個字從自己那一邊畫弧線過來
    const go: TrackKey[] = [
      [from, 0],
      [from + ms * 0.92, 1, arc],
    ]
    const y: TrackKey[] = [
      [from, 0],
      [topAt, top.y, quadOut],
      [from + ms, slot.y, quadIn],
    ]
    const scale: TrackKey[] = [
      [from, 1],
      [topAt, top.scale, sway],
      [from + ms, slot.scale],
    ]
    const tilt: TrackKey[] = [
      [from, 0],
      [topAt, 14 * Math.sign(gap), sway],
      [from + ms, 0],
    ]
    // 前後兩份走同一條路
    play(letter, { go, y, scale, tilt }, (value) => ({
      transform: `translate(${gap * value.go}px, ${value.y * unit}px) rotate(${value.tilt}deg) scale(${value.scale})`,
    }))
    // 跳到最高之後，換成小豬後面的那一份
    const swap = (name: string, before: number, after: number) => {
      const opacity: TrackKey[] = [
        [from, before],
        [swapAt, after, step],
      ]
      play(`.bankWindow-${name} ${letter}`, { opacity }, (value) => value)
    }
    swap("amount", 1, 0)
    swap("behind", 0, 1)
  })
}

/** 照時間表建立一段動畫：每一樣東西 & 跳進小豬的數字 */
export const buildBankScene = (
  { motions, gatherAt, endAt }: YesterdayPlan,
  stage: HTMLElement,
  track: (animation: Animation) => void,
) => {
  const play = createTrackPlayer({ stage, endAt, track })
  /** 畫面現在一格是幾 px：桌機一格 1px，手機照寬度換算 */
  const unit =
    (stage.querySelector<HTMLElement>(".bankPhone-view")?.offsetWidth ?? 390) /
    390
  // 位置先一次量完，播到一半才量會卡一下
  const gaps = gatherAt === undefined ? [] : getLetterGaps(stage, unit)
  Object.entries(motions).forEach(
    ([part, motion]) => motion && playMotion(play, part, motion, unit),
  )
  if (gatherAt === undefined) return
  // 數字到 gatherAt 才接手：一開窗就按的話，最後一個字還在落，太早接手會跳一下
  const trackLater = (animation: Animation) => {
    animation.effect?.updateTiming({ delay: gatherAt, fill: "forwards" })
    track(animation)
  }
  playFeed(
    createTrackPlayer({ stage, endAt: endAt - gatherAt, track: trackLater }),
    gaps,
    unit,
  )
}
