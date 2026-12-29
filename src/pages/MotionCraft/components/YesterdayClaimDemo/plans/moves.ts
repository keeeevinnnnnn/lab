import { defineTrackEase, TRACK_EASE } from "../../../tracks"
import type { YesterdayFrame, YesterdayScript } from "./types"

const { step } = TRACK_EASE

/** 曲線 */
export const YESTERDAY_CURVE = {
  /** 一動就快，慢慢停 */
  settle: defineTrackEase(0.22, 1, 0.36, 1),
  /** 衝過頭再回來 */
  back: defineTrackEase(0.34, 1.56, 0.64, 1),
  /** 衝過頭一點點再回來 */
  soft: defineTrackEase(0.34, 1.25, 0.64, 1),
  /** 往上拋，越來越慢 */
  rise: defineTrackEase(0.12, 0.6, 0.45, 1),
  /** 往下掉，越來越快 */
  fall: defineTrackEase(0.5, 0, 0.9, 0.45),
  /** 來回 */
  sway: defineTrackEase(0.45, 0, 0.55, 1),
}

const { settle, back, rise, fall, sway } = YESTERDAY_CURVE

/** 光與蝙蝠：從 at 起慢慢到位，不擋人按 */
export const enterYesterdayExtras = (at: number): YesterdayScript => {
  const flyIn = (start: number, x: number, y: number): YesterdayFrame[] => [
    [start, { opacity: 0, x, y }],
    [start + 80, { opacity: 1 }],
    [760, { x: 0, y: 0 }, settle],
  ]
  return {
    glow: [
      [at, { opacity: 0, scale: 0.8 }],
      [600, { opacity: 0.9, scale: 1 }, settle],
    ],
    batLeft: flyIn(at + 70, -90, 20),
    batRight: flyIn(at + 120, 90, -50),
  }
}

/** 光與蝙蝠：從 at 起讓開 */
export const leaveYesterdayExtras = (at: number): YesterdayScript => ({
  glow: [
    [at, {}],
    [at + 135, { opacity: 0 }],
  ],
  batLeft: [
    [at, {}],
    [at + 155, { opacity: 0, x: -50, y: -30 }, fall],
  ],
  batRight: [
    [at, {}],
    [at + 155, { opacity: 0, x: 60, y: -40 }, fall],
  ],
})

/** 整個窗被砸得往下沉再彈回來 */
export const shakeYesterdayDialog = (
  at: number,
  depth: number,
): YesterdayFrame[] => [
  [at, { y: 0 }, sway],
  [at + 45, { y: depth }, settle],
  [at + 140, { y: -depth * 0.43 }, sway],
  [at + 250, { y: 0 }, sway],
]

/** 換成今天：標題與緞帶同一刻換字 */
export const switchYesterdayToday = (at: number) =>
  ({
    today: [[at, { opacity: 1 }, step]],
    ready: [[at, { opacity: 0 }, step]],
    claimed: [
      [0, { y: 5 }],
      [at, { opacity: 1 }, step],
      [at + 55, { scale: 1.07, y: 7 }, settle],
      [at + 175, { scale: 0.99, y: -2 }, sway],
      [at + 275, { scale: 1, y: 0 }, sway],
    ],
  }) satisfies YesterdayScript

/** 今天的獎勵：從金豬背後彈到兩側，後面的光亮起來，蝙蝠飛回來 */
export const popYesterdayPrizes = (at: number): YesterdayScript => {
  const throwOut = (start: number, side: 1 | -1): YesterdayFrame[] => [
    [0, { scale: 0.4, x: 60 * side, y: 60, tilt: 30 * side }],
    [start, { opacity: 1 }, step],
    [start + 195, { scale: 1.05, x: -4 * side, y: -12, tilt: -7 * side }, rise],
    [start + 325, { scale: 1, x: 0, y: 0, tilt: 0 }, sway],
  ]
  return {
    missions: throwOut(at, 1),
    tickets: throwOut(at + 30, -1),
    bigGlow: [
      [0, { scale: 0.5 }],
      [at, {}],
      [at + 280, { opacity: 1, scale: 1 }, settle],
    ],
    batsClaimed: [
      [0, { x: -70, y: 10 }],
      [at + 30, {}],
      [at + 110, { opacity: 1 }],
      [at + 370, { x: 0, y: 0 }, settle],
    ],
  }
}

/** VIEW BONUS & MISSIONS 彈出來 */
export const popYesterdayView = (at: number): YesterdayFrame[] => [
  [0, { scale: 0.72 }],
  [at, {}],
  [at + 60, { opacity: 1 }],
  [at + 220, { scale: 1 }, back],
]
