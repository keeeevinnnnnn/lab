import { defineTrackEase, type TrackKey } from "../../../../tracks"
import {
  CLAIM_CURVE,
  type ClaimFrame,
  type ClaimMotion,
  toClaimMotion,
} from "../../../ClaimBankDemo/components/ClaimAllWindow/plans"
import { mapValues } from "lodash"

/** 怎麼離開：close → 按右上角關閉，view → 按 VIEW EVENT */
export type EntryWay = "close" | "view"

const { settle, back, rise, fall, sway } = CLAIM_CURVE

/** 曲線 */
const [slam, drop, swing, far, away] = [
  /** 標題砸下來 */
  defineTrackEase(0.55, 0, 0.85, 0.4),
  /** 炸彈從畫面外掉下來 */
  defineTrackEase(0.4, 0.25, 0.9, 0.75),
  /** 樹與人物立起來 */
  defineTrackEase(0.3, 0.55, 0.32, 1),
  /** 遠處的大樓慢慢升 */
  defineTrackEase(0.3, 0.3, 0.35, 1),
  /** 窗離開 */
  defineTrackEase(0.4, 0, 1, 1),
]

/** 標題砸到定位、炸彈開始掉、炸彈落進標題（ms） */
const [SLAM_MS, BOMB_MS, LIT_MS] = [200, 340, 680]
/** 炸彈從缺口上方多高的地方開始掉，要高過手機上緣（px） */
const BOMB_Y = -600
/** 打開後全部播完（ms） */
export const ENTRY_END_MS = 1000
/** 站好後的循環一輪多久（ms） */
export const ENTRY_IDLE_MS = 2800
/** 一輪裡火花熄滅、重新點著（ms） */
const [OUT_MS, RELIT_MS] = [1860, 2010]
/** 剛打開這麼久之內不收 VIEW EVENT：那時候的點擊多半是要點後面的頁面（ms） */
export const ENTRY_GUARD_MS = 400
/** 還沒播完就離開，剩下的用幾倍速度播：VIEW EVENT 趕快站好，關閉當場停住 */
export const ENTRY_HURRY_RATE: Record<EntryWay, number> = { view: 3, close: 0 }

/** 從 from 起花 ms 那麼久淡進來 */
const fadeIn = (from: number, ms: number): TrackKey[] => [
  [from, 0],
  [from + ms, 1],
]

/** 比標題寬的佈景一開始縮到多小，升上來時裁切的那條線才藏在標題後面 */
const NARROW = 0.82

/** 從標題後面升上來：從下面 y 那麼遠、縮小一點開始，過頭一點再回來 */
const riseUp = (
  from: number,
  to: number,
  y: number,
  over: number,
  scale = 1,
): ClaimFrame[] => [
  [from, { y, scale, opacity: 0 }],
  [from + 1, { opacity: 1 }],
  [from + (to - from) * 0.7, { y: -over, scale: 1 }, swing],
  [to, { y: 0 }, sway],
]

/** 椰子樹：倒在標題後面，甩起來過頭一點再回來 */
const swingUp = (from: number, tilt: number): ClaimFrame[] => [
  [from, { tilt, scale: 0.55, opacity: 0 }],
  [from + 60, { opacity: 1 }],
  [from + 250, { tilt: tilt > 0 ? -5 : 5, scale: 1 }, swing],
  [from + 400, { tilt: 0 }, sway],
]

/** 星光：從沒有到亮過頭，再縮回來 */
const shine = (from: number, over: number): ClaimFrame[] => [
  [from, { scale: 0, tilt: -40 }],
  [from + 108, { scale: over, tilt: 0 }, settle],
  [from + 180, { scale: 1 }, sway],
]

/** 每一樣東西的時間表，名字就是 class 的後半段 */
const FRAMES: Record<string, ClaimFrame[]> = {
  title: [
    [0, { y: -88, scale: 1.1, tilt: -3 }],
    [SLAM_MS, { y: 0, scale: 1, tilt: 0 }, slam],
    [SLAM_MS + 50, { scaleX: 1.035, scaleY: 0.92 }, settle],
    [SLAM_MS + 140, { scaleX: 0.992, scaleY: 1.018 }, sway],
    [SLAM_MS + 220, { scaleX: 1, scaleY: 1 }, sway],
    [LIT_MS, {}],
    [LIT_MS + 45, { y: 6, scaleY: 0.96 }, settle],
    [LIT_MS + 170, { y: 0, scaleY: 1 }, back],
  ],
  button: [
    [SLAM_MS, { y: -34, scale: 0.9 }],
    [SLAM_MS + 240, { y: 0, scale: 1 }, settle],
    [LIT_MS + 40, {}],
    [LIT_MS + 120, { y: 5, scale: 1.045 }, settle],
    [LIT_MS + 290, { y: 0, scale: 1 }, back],
  ],
  cityLeft: [
    [200, { y: 120, scale: NARROW, opacity: 0 }],
    [201, { opacity: 1 }],
    [640, { y: 0, scale: 1 }, far],
  ],
  cityRight: [
    [220, { y: 120, scale: NARROW, opacity: 0 }],
    [221, { opacity: 1 }],
    [640, { y: 0, scale: 1 }, far],
  ],
  palmLeft: swingUp(220, -78),
  palmRight: swingUp(250, 78),
  girls: riseUp(260, 720, 322, 6, NARROW),
  beam: [
    [380, { opacity: 0, tilt: -14, scale: 0.7 }],
    [680, { opacity: 1, tilt: 0, scale: 1 }, settle],
  ],
  coins: riseUp(340, 580, 110, 4),
  list: [
    [380, { y: 100, tilt: -24, opacity: 0 }],
    [381, { opacity: 1 }],
    [575, { y: -5, tilt: 4 }, settle],
    [680, { y: 0, tilt: 0 }, sway],
  ],
  pig: [
    [320, { y: 130, opacity: 0 }],
    [321, { opacity: 1 }],
    [490, { y: -9 }, settle],
    [550, { y: 0, scaleX: 1.03, scaleY: 0.97 }, fall],
    [600, { scaleX: 1, scaleY: 1 }, sway],
    [LIT_MS + 15, {}],
    [LIT_MS + 95, { y: -8 }, rise],
    [LIT_MS + 185, { y: 0, scaleX: 1.03, scaleY: 0.97 }, fall],
    [LIT_MS + 250, { scaleX: 1, scaleY: 1 }, sway],
  ],
  peso: [
    [LIT_MS + 20, { y: 52, opacity: 0 }],
    [LIT_MS + 21, { opacity: 1 }],
    [LIT_MS + 170, { y: -15 }, rise],
    [LIT_MS + 320, { y: 0 }, sway],
  ],
  starRing: shine(LIT_MS + 10, 1.3),
  starLeft: shine(LIT_MS + 45, 1.2),
  starRight: shine(LIT_MS + 80, 1.2),
  bomb: [
    [BOMB_MS, { y: BOMB_Y, scale: 1.7, tilt: 60, opacity: 0 }],
    [BOMB_MS + 1, { opacity: 1 }],
    [LIT_MS, { y: 0, scale: 1, tilt: 0 }, drop],
    [LIT_MS + 45, { scaleX: 1.22, scaleY: 0.8 }, settle],
    [LIT_MS + 130, { scaleX: 0.95, scaleY: 1.1 }, sway],
    [LIT_MS + 210, { scaleX: 1, scaleY: 1 }, sway],
  ],
  spark: [
    [BOMB_MS, { scale: 1.2, tilt: -60 }],
    [LIT_MS, { scale: 1, tilt: 0 }],
    [LIT_MS + 80, { scale: 2.8, tilt: 24 }, settle],
    [LIT_MS + 260, { scale: 1, tilt: 0 }, sway],
  ],
}

/** 打開窗：標題先砸下來 → 按鈕與佈景被撞出來 → 炸彈掉進標題的缺口，引信點著 */
export const ENTRY_OPEN: Record<string, ClaimMotion> = {
  ...mapValues(FRAMES, toClaimMotion),
  // 一邊走一邊淡進來的，淡入另外算
  title: { ...toClaimMotion(FRAMES.title), opacity: fadeIn(0, 70) },
  button: { ...toClaimMotion(FRAMES.button), opacity: fadeIn(SLAM_MS, 72) },
  corner: { opacity: fadeIn(0, 100) },
}

/** 站好後一輪的樣子：火花慢慢熄滅，炸彈抖兩下 → 炸彈壓扁再頂起來 → 按鈕跟著頂一下，火花重新點著 */
const IDLE_FRAMES: Record<string, ClaimFrame[]> = {
  spark: [
    [0, {}],
    [180, { scale: 1.22, tilt: 14 }],
    [378, { scale: 0.9, tilt: 4 }],
    [594, { scale: 1.14, tilt: -10 }],
    [756, { scale: 0.96, tilt: -4 }],
    [900, { scale: 1, tilt: 0 }],
    [1120, { scale: 0.74, tilt: 10 }, sway],
    [1300, { scale: 0.8, tilt: -6 }, sway],
    [1520, { scale: 0.45, tilt: 6 }, sway],
    [1660, { scale: 0.5, tilt: -4 }, sway],
    [OUT_MS, { scale: 0, tilt: 0 }, fall],
    [RELIT_MS, { tilt: -40 }],
    [RELIT_MS + 130, { scale: 1.6, tilt: 20 }, settle],
    [RELIT_MS + 390, { scale: 1, tilt: 0 }, sway],
    [ENTRY_IDLE_MS, {}],
  ],
  bomb: [
    [0, {}],
    [OUT_MS - 360, {}],
    [OUT_MS - 270, { tilt: -7 }, sway],
    [OUT_MS - 170, { tilt: 7 }, sway],
    [OUT_MS - 70, { tilt: -5 }, sway],
    [OUT_MS, { tilt: 0 }, sway],
    [OUT_MS + 100, { scaleX: 1.14, scaleY: 0.82 }, sway],
    [RELIT_MS + 80, { scaleX: 1.24, scaleY: 1.34, tilt: -7 }, settle],
    [RELIT_MS + 220, { scaleX: 1.06, scaleY: 0.96, tilt: 4 }, sway],
    [RELIT_MS + 350, { scaleX: 1, scaleY: 1, tilt: 0 }, sway],
    [ENTRY_IDLE_MS, {}],
  ],
  button: [
    [0, {}],
    [RELIT_MS, {}],
    [RELIT_MS + 140, { scale: 1.07 }, settle],
    [RELIT_MS + 310, { scale: 0.99 }, sway],
    [RELIT_MS + 440, { scale: 1 }, sway],
    [ENTRY_IDLE_MS, {}],
  ],
}

/** 一輪的樣子 → 關鍵影格，只有大小與角度會變 */
const toLoop = (frames: ClaimFrame[]): Keyframe[] => {
  let pose = { scale: 1, scaleX: 1, scaleY: 1, tilt: 0 }
  return frames.map(([ms, next], index) => {
    pose = { ...pose, ...next }
    const { scale, scaleX, scaleY, tilt } = pose
    return {
      offset: ms / ENTRY_IDLE_MS,
      transform: `rotate(${tilt}deg) scale(${scale * scaleX}, ${scale * scaleY})`,
      // 關鍵影格的曲線要寫在出發的那一格
      easing: frames[index + 1]?.[2]?.text ?? "linear",
    }
  })
}

/** 站好後一直循環：火花、炸彈、按鈕同一個節拍 */
export const ENTRY_IDLE = mapValues(IDLE_FRAMES, toLoop)

/** 一樣東西某一刻的樣子 */
export type EntryPose = ClaimFrame[1]

/** 原位、原本大小 */
const REST: EntryPose = {
  opacity: 1,
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  tilt: 0,
}

/**
 * 兩種離開：
 * close → 整個窗往下沉一點淡掉
 * view → 按鈕彈起來，引信同時燒進炸彈 → 炸彈鼓到最大 → 整個窗往前衝著淡掉
 **/
const LEAVE_FRAMES: Record<EntryWay, Record<string, ClaimFrame[]>> = {
  close: {
    body: [
      [0, {}],
      [180, { y: 26, scale: 0.95, opacity: 0 }, away],
    ],
  },
  view: {
    button: [
      [80, { scale: 1.07 }, settle],
      [180, { scale: 1 }, sway],
    ],
    spark: [
      [45, { x: -4, y: 1, scale: 2.4 }, settle],
      [120, { x: -9, y: 9, scale: 0 }, fall],
    ],
    bomb: [
      [40, {}],
      [200, { scale: 2.2, tilt: -8 }, settle],
      [320, { scale: 2.4 }],
    ],
    body: [
      [190, {}],
      [320, { scale: 1.16, opacity: 0 }, away],
    ],
  },
}
/** 兩種離開各播多久（ms） */
export const ENTRY_LEAVE_MS: Record<EntryWay, number> = {
  close: 180,
  view: 320,
}

/** 離開的時間表：第一刻不是 0 的，從那樣東西現在的樣子接著走 */
export const buildEntryLeave = (
  way: EntryWay,
  readPose: (part: string) => EntryPose,
) =>
  mapValues(LEAVE_FRAMES[way], (frames, part) => {
    const [[ms, pose, ease], ...rest] = frames
    if (!ms) return toClaimMotion(frames)
    return toClaimMotion([
      [0, readPose(part)],
      [ms, { ...REST, ...pose }, ease],
      ...rest,
    ])
  })
