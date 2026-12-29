import {
  createTrackPlayer,
  TRACK_EASE,
  type TrackKey,
  type TrackPlayer,
} from "../../tracks"
import { YESTERDAY_CURVE } from "./plans/moves"
import type {
  YesterdayMotion,
  YesterdayPart,
  YesterdayPlan,
} from "./plans/types"
import type { TargetAndTransition } from "framer-motion"

const { sway } = YESTERDAY_CURVE

/** 窗裡的一個點，從窗的左上角算起（窗寬 366 時的 px） */
type YesterdaySpot = { x: number; y: number }

/** 每一樣東西在畫面上是哪一個元素、以哪一點放大與轉 */
// prettier-ignore
const PARTS: { part: YesterdayPart; selector: string; pivot: YesterdaySpot }[] = [
  { part: "mask", selector: ".yesterdayPhone-mask", pivot: { x: 0, y: 0 } },
  { part: "dialog", selector: ".yesterdayPhone-dialog", pivot: { x: 183, y: 229 } },
  { part: "today", selector: ".yesterdayWindow-today", pivot: { x: 183, y: 60 } },
  { part: "glow", selector: ".yesterdayWindow-glow", pivot: { x: 183, y: 264 } },
  { part: "bigGlow", selector: ".yesterdayWindow-bigGlow", pivot: { x: 183, y: 229 } },
  { part: "nameplate", selector: ".yesterdayWindow-nameplate", pivot: { x: 183, y: 346 } },
  { part: "caption", selector: ".yesterdayWindow-caption", pivot: { x: 183, y: 318 } },
  { part: "amount", selector: ".yesterdayWindow-amount", pivot: { x: 183, y: 283 } },
  { part: "batLeft", selector: ".yesterdayWindow-bat--left", pivot: { x: 70, y: 220 } },
  { part: "batRight", selector: ".yesterdayWindow-bat--right", pivot: { x: 289, y: 238 } },
  { part: "missions", selector: ".yesterdayWindow-missions", pivot: { x: 110, y: 240 } },
  { part: "tickets", selector: ".yesterdayWindow-tickets", pivot: { x: 254, y: 236 } },
  { part: "coin", selector: ".yesterdayWindow-coin", pivot: { x: 183, y: 203 } },
  { part: "pig", selector: ".yesterdayWindow-pig", pivot: { x: 183, y: 344 } },
  { part: "batsClaimed", selector: ".yesterdayWindow-bat--claimed", pivot: { x: 66, y: 234 } },
  { part: "ready", selector: ".yesterdayWindow-ready", pivot: { x: 183, y: 358 } },
  { part: "claimed", selector: ".yesterdayWindow-claimed", pivot: { x: 183, y: 358 } },
  { part: "claim", selector: ".yesterdayWindow-claim", pivot: { x: 183, y: 424 } },
  { part: "view", selector: ".yesterdayWindow-view", pivot: { x: 183, y: 424 } },
  { part: "toast", selector: ".yesterdayPhone-toast", pivot: { x: 0, y: 0 } },
]

/** 兩顆按鈕按住的時候：往內縮，放開接著變暗 */
export const YESTERDAY_BTN_TAP: TargetAndTransition = {
  scale: 0.95,
  transition: { duration: 0.1, ease: "easeOut" },
}

/**
 * 數字收進 ₱ 的節奏（ms）：
 * pesoMs → ₱ 滑到正中間多久
 * digitMs → 一個數字被收進去多久
 * lagMs → 最後一個數字比第一個晚多久開始，幾位數都一樣
 **/
const GATHER = { pesoMs: 150, digitMs: 105, lagMs: 55 }

/** 立體翻的時候離眼睛多遠（px） */
const DEPTH = 800
/** 沒寫到的軌道：不移動、原本大小 */
const STILL: TrackKey[] = [[0, 0]]
const FULL: TrackKey[] = [[0, 1]]

/** 讓一樣東西照時間表動，有寫到的才建立 */
const playMotion = (
  play: TrackPlayer,
  selector: string,
  { opacity, pivot, ...motion }: YesterdayMotion & { pivot: YesterdaySpot },
  unit: number,
) => {
  if (opacity) play(selector, { opacity }, (value) => value)
  if (!Object.values(motion).some(Boolean)) return
  const { x = STILL, y = STILL, tilt = STILL } = motion
  const { scale = FULL, scaleX = FULL, scaleY = FULL } = motion
  const { turnX = STILL, turnY = STILL } = motion
  const isSolid = Boolean(motion.turnX ?? motion.turnY)
  play(
    selector,
    { x, y, tilt, scale, scaleX, scaleY, turnX, turnY },
    (value) => ({
      transform: [
        `translate(${(pivot.x + value.x) * unit}px, ${(pivot.y + value.y) * unit}px)`,
        ...(isSolid
          ? [
              `perspective(${DEPTH * unit}px) rotateX(${value.turnX}deg) rotateY(${value.turnY}deg)`,
            ]
          : []),
        `rotate(${value.tilt}deg)`,
        `scale(${value.scale * value.scaleX}, ${value.scale * value.scaleY})`,
        `translate(${-pivot.x * unit}px, ${-pivot.y * unit}px)`,
      ].join(" "),
    }),
  )
}

/** 金額的每一個字離正中間多遠（px） */
const getLetterGaps = (stage: HTMLElement) =>
  [...stage.querySelectorAll<HTMLElement>(".yesterdayWindow-letter")].map(
    ({ parentElement, offsetWidth, offsetLeft }) =>
      ((parentElement?.offsetWidth ?? 0) - offsetWidth) / 2 - offsetLeft,
  )

/** 從 at 那一刻起，₱ 滑到正中間，數字從左到右一個一個縮小、收進 ₱ 裡 */
const playGather = (play: TrackPlayer, gaps: number[], at: number) => {
  gaps.forEach((gap, index) => {
    const selector = `.yesterdayWindow-letter:nth-child(${index + 1})`
    if (!index) {
      const go: TrackKey[] = [
        [at, 0],
        [at + GATHER.pesoMs, 1, sway],
      ]
      play(selector, { go }, (value) => ({
        transform: `translateX(${gap * value.go}px)`,
      }))
      return
    }
    const from =
      at + (GATHER.lagMs * (index - 1)) / Math.max(1, gaps.length - 2)
    const go: TrackKey[] = [
      [from, 0],
      [from + GATHER.digitMs, 1, TRACK_EASE.quadIn],
    ]
    play(selector, { go }, (value) => ({
      transform: `translateX(${gap * value.go}px) scale(${1 - 0.6 * value.go})`,
      // 快碰到 ₱ 才淡掉
      opacity: Math.min(1, (1 - value.go) / 0.45),
    }))
  })
}

/** 照時間表建立一段動畫：每一樣東西 & 收進 ₱ 的數字 */
export const buildYesterdayScene = (
  { motions, gatherAt, endAt }: YesterdayPlan,
  stage: HTMLElement,
  track: (animation: Animation) => void,
) => {
  const play = createTrackPlayer({ stage, endAt, track })
  /** 畫面現在一格是幾 px：桌機一格 1px，手機照寬度換算 */
  const unit =
    (stage.querySelector<HTMLElement>(".yesterdayPhone-view")?.offsetWidth ??
      390) / 390
  // 位置先一次量完，播到一半才量會卡一下
  const gaps = gatherAt === undefined ? [] : getLetterGaps(stage)
  PARTS.forEach(({ part, selector, pivot }) => {
    const motion = motions[part]
    if (motion) playMotion(play, selector, { ...motion, pivot }, unit)
  })
  if (gatherAt !== undefined) playGather(play, gaps, gatherAt)
}
