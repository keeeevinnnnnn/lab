import {
  defineTrackEase,
  swayTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import { getClaimAllSpot } from "../../constants"
import { rollClaimAll } from "../../plans/common"
import type { ClaimAllScene } from "../../plans/types"
import {
  CLAIM_ALL_EASE,
  CLAIM_ALL_WAIT_FROM_MS,
  emptyClaimAll,
  getClaimAllPunch,
  pressClaimAll,
  pulseTrack,
  releaseClaimAll,
  shakeClaimAll,
  showClaimAll,
  startTrack,
} from "./shared"
import { range, sum } from "lodash"

const { step, out, inOut } = TRACK_EASE

/** 入口壓扁：寬撐到多少、高壓到多少、多久（ms） */
const SQUASH = { wide: 1.03, tall: 0.88, ms: 140 }
/** 等的時候入口一鬆一緊：最鬆時的寬、高，半輪多久（ms） */
const BREATHE = { wide: 1.012, tall: 0.95, halfMs: 430 }
/** 入口把窗吐出來：先拉高再回來，寬、高在兩個時刻的大小 */
const SPIT = { wide: [0.97, 1.015], tall: [1.12, 0.97] }
/** 看板把窗吞進去：整塊鼓起來再回來，寬、高在兩個時刻的大小 */
const GULP = { wide: [1.05, 0.985], tall: [1.07, 0.98] }
/** 鼓一下要多久（ms） */
const PUFF_MS = 380
/** 窗彈出來：比入口晚多久（ms）、從多大、多久（ms） */
const OPEN = { lag: 50, scale: 0.1, ms: 420 }
/** 窗收進去：縮到多小、多久、從哪一刻淡掉、淡多久（ms） */
const CLOSE = { scale: 0.1, ms: 340, fadeAt: 305, fadeMs: 35 }
/** 窗的中心在哪（px），入口的中心在多高 */
const CENTER = { x: 195, y: 300, panelY: 239 }
/** 看板從哪一刻開始鼓起來、金額往上加多久（ms） */
const SWALLOW = { at: 315, rollMs: 170 }

/** 領到後多久看到金額、可以按（ms） */
export const POP_READ_MS = 190
/** 按下 CONFIRM 之後各要多久（ms）：錢進看板、可以開下一個窗 */
export const POP_LAGS = { credit: SWALLOW.at + SWALLOW.rollMs, next: 660 }

/** 彈出來 */
const POP_EASE = defineTrackEase(0.2, 0.7, 0.4, 1)
/** 往看板縮，越走越快 */
const SUCK_EASE = defineTrackEase(0.45, 0, 0.75, 0.55)
/** 縮進去的最後一段 */
const SWALLOW_EASE = defineTrackEase(0.3, 0.3, 0.7, 1)

/** 給開發看的規則：開窗與關窗 */
export const POP_RULE = `- 領到的那一刻入口先拉高一下，晚 ${OPEN.lag} 窗才從入口的中心、${OPEN.scale} 倍大彈到滿版，衝過一點再回來；窗一出現就不透明
- 窗的圖與金額整張一起動，不用拆成兩層
- 按 CONFIRM 後整個窗往看板的金額縮進去，越走越快；縮到 ${CLOSE.scale} 倍、進了放數字的那一格才消失
- 窗進去的同時看板整塊鼓一下，金額在 ${SWALLOW.rollMs} 內往上加完
- 任務卡與入口在窗離開的途中換成已領
- 按下 CONFIRM 之後 ${POP_LAGS.next}，就可以開下一個窗`

/** 給開發看的規則：還沒回來的時候 */
export const POP_WAIT = `- 入口整塊壓扁，寬 ${SQUASH.wide}、高 ${SQUASH.tall}，憋著不動
- 之後在寬 ${SQUASH.wide} 與 ${BREATHE.wide}、高 ${SQUASH.tall} 與 ${BREATHE.tall} 之間一鬆一緊，單程 ${BREATHE.halfMs}（${TRACK_EASE.sine.text}）
- 結果回來時從當下的大小接著拉高`

/** 給開發看的規則：沒領到 */
export const POP_FAIL = `- 入口從壓扁彈回原樣
- 晃的是按鈕，入口整塊不晃`

/** 整塊鼓一下：先鼓 → 縮過頭 → 回到原樣 */
const puff = (at: number, [big, small]: number[]): TrackKey[] =>
  startTrack(at, [
    [PUFF_MS * 0.19, big, out],
    [PUFF_MS * 0.44, small, inOut],
    [PUFF_MS, 1, inOut],
  ])

/** 壓扁之後一鬆一緊，直到 until */
const squeeze = (tight: number, loose: number, until: number) => {
  const pressed: TrackKey[] = [
    [0, 1],
    [SQUASH.ms, tight, CLAIM_ALL_EASE.quick],
    [CLAIM_ALL_WAIT_FROM_MS, tight],
  ]
  if (until <= CLAIM_ALL_WAIT_FROM_MS) return pressed
  return swayTrack(pressed, {
    middle: (tight + loose) / 2,
    reach: (loose - tight) / 2,
    halfMs: BREATHE.halfMs,
    until,
  })
}

/** 按下去之後：入口整塊壓扁憋著 */
export const waitPop = (until: number): ClaimAllScene => ({
  parts: {
    button: pressClaimAll(),
    panel: {
      wide: squeeze(SQUASH.wide, BREATHE.wide, until),
      tall: squeeze(SQUASH.tall, BREATHE.tall, until),
    },
  },
})

/** 領到 → 入口拉高一下，把窗吐出來 */
export const openPop = (at: number): ClaimAllScene => {
  const windowAt = at + OPEN.lag
  /** 窗的一條軌道：從入口 → 衝過頭 → 縮回一點 → 站好 */
  const toKeys = ([from, over, back, end]: number[]) =>
    startTrack(windowAt, [
      [0, from],
      [OPEN.ms * 0.46, over, POP_EASE],
      [OPEN.ms * 0.72, back, inOut],
      [OPEN.ms, end, inOut],
    ])

  return {
    parts: {
      panel: { wide: puff(at, SPIT.wide), tall: puff(at, SPIT.tall) },
      mask: {
        opacity: [
          [windowAt, 0],
          [windowAt + 220, 0.62],
        ],
      },
      window: {
        opacity: showClaimAll(windowAt),
        y: toKeys([CENTER.panelY - CENTER.y, -16, 3, 0]),
        wide: toKeys([OPEN.scale, 0.97, 1.02, 1]),
        tall: toKeys([OPEN.scale, 1.04, 0.985, 1]),
      },
    },
  }
}

/** 按 CONFIRM → 整個窗被看板的金額吸進去，看板鼓一下 */
export const closePop = (at: number, shares: number[]): ClaimAllScene => {
  const spot = getClaimAllSpot(0, "total")
  const [x, y] = [spot.x - CENTER.x, spot.y - CENTER.y]
  /** 窗的一條軌道：下沉 → 往看板縮 → 縮進那一格 */
  const toKeys = ([from, sink, half, end]: number[]) =>
    startTrack(at, [
      [0, from],
      [CLOSE.ms * 0.2, sink, out],
      [CLOSE.ms * 0.68, half, SUCK_EASE],
      [CLOSE.ms, end, SWALLOW_EASE],
    ])
  const swallowAt = at + SWALLOW.at

  return {
    parts: {
      window: {
        opacity: [
          [at + CLOSE.fadeAt, 1],
          [at + CLOSE.fadeAt + CLOSE.fadeMs, 0],
        ],
        x: toKeys([0, 0, x * 0.42, x]),
        y: toKeys([0, 8, y * 0.6, y]),
        wide: toKeys([1, 1.03, 0.42, CLOSE.scale]),
        tall: toKeys([1, 0.955, 0.42, CLOSE.scale]),
      },
      mask: {
        opacity: [
          [at + 110, 0.62],
          [at + 330, 0],
        ],
      },
      board: {
        wide: [[swallowAt, 1], ...puff(swallowAt, GULP.wide)],
        tall: [[swallowAt, 1], ...puff(swallowAt, GULP.tall)],
      },
      total: {
        row: rollClaimAll(swallowAt, SWALLOW.rollMs),
        scale: pulseTrack(swallowAt, {
          to: getClaimAllPunch(sum(shares)),
          ms: 380,
          peak: 0.23,
          ease: out,
        }),
      },
      unclaimed: { row: emptyClaimAll(at + 120) },
    },
    done: [
      [0, 0],
      [at + 120, 1, step],
    ],
    cards: range(3).map(() => ({
      done: [
        [at + 160, 0],
        [at + 280, 1],
      ],
    })),
  }
}

/** 沒領到 → 入口彈回原樣，按鈕晃一下 */
export const failPop = (at: number): ClaimAllScene => ({
  parts: {
    button: { ...releaseClaimAll(at), x: shakeClaimAll(at + 40) },
    panel: {
      wide: [[at + 260, 1, CLAIM_ALL_EASE.back]],
      tall: [[at + 260, 1, CLAIM_ALL_EASE.back]],
    },
  },
})
