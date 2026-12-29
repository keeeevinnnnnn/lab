import { defineTrackEase, TRACK_EASE, type TrackKey } from "../../../../tracks"
import { CLAIM_ALL_LEVEL_MAX, type ClaimAllAsk } from "../../constants"
import { calmClaimAllPlan } from "../../plans/common"
import type { ClaimAllPlan, ClaimAllScene } from "../../plans/types"
import { getLevelBeats, LEVEL_BEAT_RULE } from "./beats"
import { BELT_RULE, buildBelt } from "./belt"
import { closeLift, LIFT_LAGS } from "./lift"
import { RUN_RULE, runAmount } from "./run"
import {
  CLAIM_ALL_WAIT_FROM_MS,
  CLOSE_LAG_MS,
  CONFIRM,
  defineClaimAllWay,
  emptyClaimAll,
  joinClaimAllScenes,
  pressClaimAll,
  releaseClaimAll,
  repeatTrack,
  shakeClaimAll,
  showClaimAll,
  startTrack,
} from "./shared"
import { showWon, STACK_WON_MS, WON_RULE } from "./won"
import { map, omit, range, sum } from "lodash"

const { out, inOut } = TRACK_EASE

/** 等的時候由下往上點名：一輪多久、下一個晚多久、抬起與放下各多久（ms）、抬多高（px） */
const CALL = { every: 1120, lag: 130, upMs: 136, downMs: 204, y: 7 }
/** 抬到一半的放回原位要多久：領到、沒領到（ms） */
const PUT_DOWN = { claimed: 180, failed: 120 }
/** 窗從下面多遠升上來（px）、多久（ms） */
const RISE = { y: 575, ms: 320 }
/** 窗後面壓多暗 */
const DARK = 0.62
/** 減少動態時，關窗淡多久（ms） */
const CALM_FADE_MS = 200
/** YOU HAVE WON! 播完後多久停住，等使用者按 CONFIRM（ms） */
const HOLD_LAG_MS = 60

/** 窗升上來 */
const RISE_EASE = defineTrackEase(0.18, 0.85, 0.25, 1)

/** 一次領三關時，每一關在領到後多久加上去（ms） */
const [, SECOND_MS, THIRD_MS] = getLevelBeats(3)

/** 最多幾關，每一關在領到後多久加上去（ms），寫給開發看 */
const MAX_BEATS = getLevelBeats(CLAIM_ALL_LEVEL_MAX)
  .map((ms) => Math.round(ms))
  .join("、")
/** 領到後多久可以按 CONFIRM：窗快到位（ms） */
const CONFIRM_LAG_MS = 200
/** 關數多時，YOU HAVE WON! 播完後多久當作按下 CONFIRM（ms） */
const PRESS_LAG_MS = 460

/** 給開發看的規則：開窗那一段 */
export const STACK_RULE = `- 窗從畫面下緣升上來，全程不透明
- 金額一關一關往上加：第 1 關跟著窗一起出現，領到後 ${Math.round(SECOND_MS)} 加完第 2 關，${Math.round(THIRD_MS)} 加完第 3 關
${RUN_RULE}
- YOU HAVE WON! 的位置先放等級標籤，加到哪一關，那一關就滑到正中間放大
${BELT_RULE}
${WON_RULE}
- 標籤只放有領到的關卡，照等級由小到大
- 不是 3 關時，每一關在領到後多久加完：
${LEVEL_BEAT_RULE}
- ${CLAIM_ALL_LEVEL_MAX} 關照上面算出來是：${MAX_BEATS}
- 加完停住等使用者按時，CONFIRM 完全不動；按下去才縮一下
- 金額要跟窗的圖分開：脹一下時只有金額在動；升上來與離開時整個窗一起動`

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
const waitStack = (until: number): ClaimAllScene => ({
  parts: { button: pressClaimAll(), unclaimed: { y: callOut(3, until) } },
  cards: range(3).map((index) => ({ y: callOut(2 - index, until) })),
})

/** 領到 → 窗升上來，金額一關一拍加成總額，加到哪一關那一顆標籤就滑到正中間 → 換成 YOU HAVE WON! */
const openStack = (at: number, shares: number[]): ClaimAllScene => {
  const beats = getLevelBeats(shares.length).map((ms, index) => ({
    ms: at + ms,
    value: sum(shares.slice(0, index + 1)),
  }))
  const { x, scale, chars } = runAmount(beats)
  const settled = putDown(at, PUT_DOWN.claimed)
  const { leave, parts } = showWon(beats[beats.length - 1].ms)
  const scene: ClaimAllScene = {
    ...settled,
    parts: {
      ...settled.parts,
      mask: {
        opacity: [
          [at, 0],
          [at + 170, DARK],
        ],
      },
      window: {
        opacity: showClaimAll(at),
        y: startTrack(at, [
          [0, RISE.y],
          [RISE.ms, 0, RISE_EASE],
        ]),
      },
      amount: { x, scale },
      ...parts,
    },
    chars,
  }
  // 只有一筆就沒有東西要加，不放標籤
  if (beats.length < 2) return scene
  return { ...scene, levels: buildBelt(map(beats, "ms"), leave) }
}

/** 停在哪一刻等使用者按 CONFIRM & 按了從哪一刻接著播；沒領到就不用停 */
export const getStackStops = ({ readAt, closeAt, endAt }: ClaimAllPlan) =>
  readAt === undefined
    ? { holdAt: endAt }
    : {
        // 要停在 CONFIRM 縮下去之前，停在同一刻會看到它自己動一下
        holdAt: readAt + STACK_WON_MS + HOLD_LAG_MS,
        resumeAt: closeAt - CONFIRM.downMs,
      }

/** 減少動態：只留淡入淡出，窗與壓暗在原地淡掉 */
export const calmStack = (plan: ClaimAllPlan): ClaimAllPlan => {
  const { closeAt, readAt, cards } = plan
  const calm = {
    ...calmClaimAllPlan(plan),
    cards: cards?.map(({ done }) => ({ done })),
  }
  if (readAt === undefined) return calm
  /** 關窗時從多亮淡掉 */
  const fadeFrom = (value: number): TrackKey[] => [
    [closeAt, value],
    [closeAt + CALM_FADE_MS, 0],
  ]
  const { parts } = joinClaimAllScenes(calm, {
    parts: {
      window: { opacity: fadeFrom(1) },
      mask: { opacity: fadeFrom(DARK) },
    },
  })
  // 窗還蓋著的時候就換成新的，淡掉後看到的已經是加好的
  const total = { row: emptyClaimAll(closeAt) }
  return { ...calm, parts: { ...omit(parts, "glow"), total } }
}

/** 沒領到 → 抬到一半的放下，按鈕彈回來，入口晃一下 */
const failStack = (at: number): ClaimAllScene => {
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

/** 逐關加總的完整時間表，領幾關都用這一份 */
export const buildStackPlan = (ask: ClaimAllAsk) => {
  const readMs = Math.max(...getLevelBeats(ask.shares.length))
  return defineClaimAllWay({
    wait: waitStack,
    open: openStack,
    close: closeLift,
    fail: failStack,
    lags: { ...LIFT_LAGS, read: readMs, confirm: CONFIRM_LAG_MS },
    // 關數多時，等 YOU HAVE WON! 播完才關窗
    closeLag: Math.max(CLOSE_LAG_MS, readMs + STACK_WON_MS + PRESS_LAG_MS),
  })(ask)
}
