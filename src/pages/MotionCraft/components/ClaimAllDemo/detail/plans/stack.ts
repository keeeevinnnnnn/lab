import { defineTrackEase, TRACK_EASE, type TrackKey } from "../../../../tracks"
import { getClaimAllAmountWidth } from "../../constants"
import { countClaimAll } from "../../plans/common"
import type { ClaimAllMotion, ClaimAllScene } from "../../plans/types"
import {
  CLAIM_ALL_EASE,
  CLAIM_ALL_SPLIT_RULE,
  CLAIM_ALL_WAIT_FROM_MS,
  pressClaimAll,
  releaseClaimAll,
  repeatTrack,
  shakeClaimAll,
  showClaimAll,
  startTrack,
} from "./shared"
import { range, sum } from "lodash"

const { step, out, inOut } = TRACK_EASE

/** 等的時候由下往上點名：一輪多久、下一個晚多久、抬起與放下各多久（ms）、抬多高（px） */
const CALL = { every: 1120, lag: 130, upMs: 136, downMs: 204, y: 7 }
/** 抬到一半的放回原位要多久：領到、沒領到（ms） */
const PUT_DOWN = { claimed: 180, failed: 120 }
/** 窗從下面多遠升上來（px）、多久（ms） */
const RISE = { y: 575, ms: 320 }
/** 一關一拍：第二拍晚多久、之後每拍隔多久（ms） */
const BEAT = { first: 350, gap: 190 }
/** 每一拍脹多大、多久收回（ms）；最後一拍更大、收更久，最寬到哪（px） */
const PUNCH = { scale: 1.16, ms: 140, last: 1.36, lastMs: 300, width: 366 }
/** 等級標籤：還沒輪到時多淡；輪到時從多大蓋下來、多久（ms） */
const BADGE = { dim: 0.32, from: 1.45, ms: 160 }
/** 標籤換成 YOU HAVE WON!：最後一拍後多久、淡掉多久、多久後接上、接上多久（ms）、從多大 */
const WON = { lag: 260, outMs: 90, inAt: 60, inMs: 120, from: 0.9 }

/** 窗升上來 */
const RISE_EASE = defineTrackEase(0.18, 0.85, 0.25, 1)
/** 最後一拍收回來時稍微過頭 */
const SOFT_EASE = defineTrackEase(0.3, 1.25, 0.5, 1)

/** 領到後多久看到總額：第三拍 & 多久可以按 CONFIRM：窗快到位（ms） */
export const STACK_LAGS = { read: BEAT.first + BEAT.gap, confirm: 200 }

/** 給開發看的規則：開窗那一段 */
export const STACK_RULE = `- 窗從畫面下緣升上來，全程不透明
- 金額一關一拍往上加，每個數至少停 ${BEAT.gap}：第 1 關跟著窗一起出現，領到後 ${BEAT.first} 加上第 2 關，再 ${BEAT.gap} 加上第 3 關；每加一次脹一下，最後一拍脹得最大，整組最寬 ${PUNCH.width}px
- YOU HAVE WON! 的位置先放三顆等級標籤，還沒輪到的是淡的，加到哪一關就亮哪一顆；最後一拍過 ${WON.lag} 換成 YOU HAVE WON!
- 超過 3 關仍然只有三拍：第三拍把剩下的一次加完，第三顆標籤改成「+幾關」，這張圖要另外出
- 只有 1 關就一開始便是總額，不放標籤
${CLAIM_ALL_SPLIT_RULE}`

/** 給開發看的規則：還沒回來的時候 */
export const STACK_WAIT = `- 可領的任務卡由下往上輪流抬 ${CALL.y}px，最後是待領金額：抬起 ${CALL.upMs}（${out.text}）、放下 ${CALL.downMs}（${inOut.text}）；下一個晚 ${CALL.lag}，${CALL.every} 一輪
- 抬到一半領到了，${PUT_DOWN.claimed} 內放回原位`

/** 給開發看的規則：沒領到 */
export const STACK_FAIL = `- 抬到一半的在 ${PUT_DOWN.failed} 內放回原位
- 入口整塊左右晃一下`

/** 等的時候輪到第幾個抬起來：最下面那張任務卡先，待領金額最後 */
const callOut = (order: number, until: number) =>
  repeatTrack(
    [
      [0, 0],
      [CALL.upMs, -CALL.y, out],
      [CALL.upMs + CALL.downMs, 0, inOut],
    ],
    {
      from: CLAIM_ALL_WAIT_FROM_MS + CALL.lag * order,
      every: CALL.every,
      until,
    },
  )

/** 抬到一半的都放回原位 */
const putDown = (at: number, ms: number): ClaimAllScene => {
  const y: TrackKey[] = [[at + ms, 0, inOut]]
  return { parts: { unclaimed: { y } }, cards: range(3).map(() => ({ y })) }
}

/** 按下去之後：任務卡由下往上輪流抬起來，最後是待領金額 */
export const waitStack = (until: number): ClaimAllScene => ({
  parts: { button: pressClaimAll(), unclaimed: { y: callOut(3, until) } },
  cards: range(3).map((index) => ({ y: callOut(2 - index, until) })),
})

/** 領到 → 窗升上來，金額一關一拍加成總額，加到哪一關就亮哪一顆標籤 */
export const openStack = (at: number, shares: number[]): ClaimAllScene => {
  const beats = shares.map((_, index) => ({
    ms: at + (index ? BEAT.first + BEAT.gap * (index - 1) : 0),
    value: sum(shares.slice(0, index + 1)),
  }))
  const { shift, chars } = countClaimAll(beats)
  const settled = putDown(at, PUT_DOWN.claimed)
  const wonAt = beats[beats.length - 1].ms + WON.lag
  /** 最後一拍脹多大 */
  const last = Math.min(
    PUNCH.last,
    PUNCH.width / getClaimAllAmountWidth(sum(shares)),
  )

  return {
    ...settled,
    parts: {
      ...settled.parts,
      mask: {
        opacity: [
          [at, 0],
          [at + 170, 0.62],
        ],
      },
      window: {
        opacity: showClaimAll(at),
        y: startTrack(at, [
          [0, RISE.y],
          [RISE.ms, 0, RISE_EASE],
        ]),
      },
      amount: {
        x: shift,
        scale: beats.flatMap(({ ms }, index): TrackKey[] =>
          index < beats.length - 1
            ? [
                [ms, PUNCH.scale, step],
                [ms + PUNCH.ms, 1, out],
              ]
            : [
                [ms, last, step],
                [ms + PUNCH.lastMs, 1, SOFT_EASE],
              ],
        ),
      },
      won: {
        opacity: [
          [0, 0],
          [wonAt + WON.inAt, 0],
          [wonAt + WON.inAt + WON.inMs, 1],
        ],
        scale: startTrack(wonAt + WON.inAt, [
          [0, WON.from],
          [WON.inMs, 1, out],
        ]),
      },
    },
    chars,
    levels: beats.map(({ ms }, index): ClaimAllMotion => {
      const leave: TrackKey[] = [
        [wonAt, 1],
        [wonAt + WON.outMs, 0],
      ]
      if (!index) return { opacity: [...showClaimAll(at), ...leave] }
      return {
        opacity: [[0, 0], [at, BADGE.dim, step], [ms, 1, step], ...leave],
        scale: [
          [ms - 1, 1],
          [ms, BADGE.from, step],
          [ms + BADGE.ms, 1, CLAIM_ALL_EASE.quick],
        ],
      }
    }),
  }
}

/** 沒領到 → 抬到一半的放下，按鈕彈回來，入口晃一下 */
export const failStack = (at: number): ClaimAllScene => {
  const settled = putDown(at, PUT_DOWN.failed)
  return {
    ...settled,
    parts: {
      ...settled.parts,
      button: releaseClaimAll(at),
      panel: { x: shakeClaimAll(at) },
    },
  }
}
