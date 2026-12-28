import {
  defineTrackEase,
  readTrack,
  swayTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import { CLAIM_ALL_PUSH_ROW } from "../../constants"
import type { ClaimAllScene } from "../../plans/types"
import {
  CLAIM_ALL_EASE,
  CLAIM_ALL_SWAP_RULE,
  CLAIM_ALL_WAIT_FROM_MS,
  getClaimAllPunch,
  pressClaimAll,
  pulseTrack,
  releaseClaimAll,
  shakeClaimAll,
  startTrack,
  swapClaimAllDark,
} from "./shared"
import { range, sum } from "lodash"

const { step, out, inOut } = TRACK_EASE

/** 按下去：旁邊暗到多少、亮的那一圈從多大收進來、多久（ms） */
export const LIGHT_DIM = { opacity: 0.62, scale: 1.06, ms: 220 }
/** 等的時候：暗幕在哪兩個值之間來回、半輪多久（ms） */
const BREATHE = { dark: 0.42, halfMs: 620 }
/** 開窗後與收窗時暗到多少 */
const DARK = 0.66
/** 領到時入口在燈裡鼓一下：多大、多久（ms）、走到幾成時最大 */
const PUFF = { scale: 1.045, ms: 280, peak: 0.25 }
/** 入口的燈收掉：晚多久、多久（ms） */
const LIGHT_OFF = { lag: 60, ms: 90 }
/** 燈收完，窗才從暗處浮出來：晚多久、從下面多遠（px）、從多大、多久、淡入多久（ms） */
const RISE = {
  lag: LIGHT_OFF.lag + LIGHT_OFF.ms,
  y: 30,
  scale: 0.965,
  ms: 320,
  fadeMs: 70,
}
/** 按 CONFIRM 後窗與整頁一起暗掉：多久（ms）、最暗到多少 */
const BLACKOUT = { ms: 100, dark: 0.85 }
/** 燈落在看板與入口要多久（ms） */
const LIGHT_DOWN_MS = 90
/** 金額往上推：入口晚多久、多久，看板晚多久、多久（ms） */
const PUSH = { outAt: 190, outMs: 200, inAt: 250, inMs: 220 }
/** 整頁的燈打開：晚多久、多久（ms） */
const LIGHT_ON = { lag: 500, ms: 200 }
/** 沒領到：燈多久打開（ms） */
const RESTORE_MS = 180

/** 領到後多久看到金額、可以按（ms） */
export const LIGHT_READ_MS = RISE.lag + RISE.fadeMs
/** 按下 CONFIRM 之後各要多久（ms）：錢進看板、可以開下一個窗 */
export const LIGHT_LAGS = { credit: PUSH.inAt + PUSH.inMs, next: 640 }

/** 升上來，尾段很長 */
const RISE_EASE = defineTrackEase(0.16, 1, 0.3, 1)
/** 把字推過去 */
const PUSH_EASE = defineTrackEase(0.3, 0, 0.1, 1)

/** 給開發看的規則：開窗與關窗 */
export const LIGHT_RULE = `- 按下去旁邊全部暗到 ${LIGHT_DIM.opacity}，只留入口亮著
- 領到的那一刻入口在燈裡鼓一下，燈在 ${RISE.lag} 時收完，窗才從暗處浮出來
- 按 CONFIRM 後窗在 ${BLACKOUT.ms} 內淡掉，整頁同時暗到 ${BLACKOUT.dark}，燈再落在看板與入口這兩塊；旁邊從頭到尾都是暗的
${CLAIM_ALL_SWAP_RULE}
- 入口的待領金額往上推出去變成 0，看板的舊金額往上推出去、新的從下面推進來
- 任務卡與入口的按鈕在暗處就換成已領，燈照到時已經換好
- 按下 CONFIRM 之後 ${LIGHT_LAGS.next}，就可以開下一個窗`

/** 給開發看的規則：還沒回來的時候 */
export const LIGHT_WAIT = `- 旁邊的暗度在 ${LIGHT_DIM.opacity} 與 ${BREATHE.dark} 之間慢慢來回，單程 ${BREATHE.halfMs}（${TRACK_EASE.sine.text}）；入口一直是亮的
- 結果回來時從當下的亮度接著走`

/** 給開發看的規則：沒領到 */
export const LIGHT_FAIL = `- 旁邊的燈在 ${RESTORE_MS} 內打開
- 入口整塊左右晃一下`

/** 從第一個值開始，等夠久了就在兩個值之間來回，直到 until */
const breathe = (keys: TrackKey[], low: number, until: number) => {
  const high = keys[keys.length - 1][1]
  const still: TrackKey[] = [...keys, [CLAIM_ALL_WAIT_FROM_MS, high]]
  if (until <= CLAIM_ALL_WAIT_FROM_MS) return still
  return swayTrack(still, {
    middle: (high + low) / 2,
    reach: (low - high) / 2,
    halfMs: BREATHE.halfMs,
    until,
  })
}

/** 金額往上推：舊的出去，新的從下面進來 */
const push = (at: number, ms: number): TrackKey[] => [
  [0, 0],
  [at, CLAIM_ALL_PUSH_ROW, step],
  [at + ms, CLAIM_ALL_PUSH_ROW + 1, PUSH_EASE],
]

/** 旁邊暗掉，只留入口亮著 */
export const lightPanel = () => {
  const opacity: TrackKey[] = [
    [0, 0],
    [LIGHT_DIM.ms, LIGHT_DIM.opacity, CLAIM_ALL_EASE.quick],
  ]
  const scale: TrackKey[] = [
    [0, LIGHT_DIM.scale],
    [LIGHT_DIM.ms, 1, CLAIM_ALL_EASE.quick],
  ]
  return { opacity, scale }
}

/** 按下去之後：旁邊暗掉，只留入口亮著，等久了慢慢一明一暗 */
export const waitLight = (until: number): ClaimAllScene => {
  const { opacity, scale } = lightPanel()
  return {
    parts: {
      button: pressClaimAll(),
      panelLight: { opacity: breathe(opacity, BREATHE.dark, until), scale },
    },
  }
}

/** 領到 → 入口在燈裡鼓一下，燈收掉，窗從暗處浮出來 */
export const openLight = (
  at: number,
  _shares: number[],
  { parts }: ClaimAllScene,
): ClaimAllScene => {
  /** 剛領到時旁邊多暗 */
  const around = readTrack(parts.panelLight?.opacity ?? [[0, 0]])(at)
  const { coming, leaving } = swapClaimAllDark({
    at: at + LIGHT_OFF.lag,
    ms: LIGHT_OFF.ms,
    from: around,
    to: DARK,
  })
  const windowAt = at + RISE.lag

  return {
    parts: {
      panel: {
        scale: pulseTrack(at, {
          to: PUFF.scale,
          ms: PUFF.ms,
          peak: PUFF.peak,
        }),
      },
      panelLight: { opacity: leaving },
      mask: { opacity: coming },
      window: {
        opacity: [
          [windowAt, 0],
          [windowAt + RISE.fadeMs, 1],
        ],
        y: startTrack(windowAt, [
          [0, RISE.y],
          [RISE.ms, 0, RISE_EASE],
        ]),
        scale: startTrack(windowAt, [
          [0, RISE.scale],
          [RISE.ms, 1, RISE_EASE],
        ]),
      },
      amount: { scale: pulseTrack(at + LIGHT_READ_MS, { to: 1.16, ms: 360 }) },
    },
  }
}

/** 按 CONFIRM → 窗與整頁一起暗掉，燈落在看板與入口，金額從入口推進看板，再開燈 */
export const closeLight = (at: number, shares: number[]): ClaimAllScene => {
  const { coming, leaving } = swapClaimAllDark({
    at: at + BLACKOUT.ms,
    ms: LIGHT_DOWN_MS,
    from: BLACKOUT.dark,
    to: DARK,
  })
  const onAt = at + LIGHT_ON.lag
  const done: TrackKey[] = [
    [0, 0],
    [at + 40, 1, step],
  ]

  return {
    parts: {
      window: {
        opacity: [
          [at, 1],
          [at + BLACKOUT.ms, 0],
        ],
      },
      topLight: {
        opacity: [...coming, [onAt, DARK], [onAt + LIGHT_ON.ms, 0]],
      },
      mask: { opacity: [[at, DARK], ...leaving] },
      unclaimed: { row: push(at + PUSH.outAt, PUSH.outMs) },
      total: {
        row: push(at + PUSH.inAt, PUSH.inMs),
        scale: pulseTrack(at + PUSH.inAt + PUSH.inMs * 0.45, {
          to: getClaimAllPunch(sum(shares)),
          ms: 340,
          peak: 0.27,
          ease: out,
        }),
      },
    },
    done,
    cards: range(3).map(() => ({ done })),
  }
}

/** 沒領到 → 燈打開，按鈕彈回來，入口晃一下 */
export const failLight = (at: number): ClaimAllScene => ({
  parts: {
    button: releaseClaimAll(at),
    panelLight: { opacity: [[at + RESTORE_MS, 0]] },
    panel: { x: shakeClaimAll(at) },
  },
})
