import { defineTrackEase, TRACK_EASE, type TrackKey } from "../../../../tracks"
import { calmClaimAllPlan } from "../../plans/common"
import type { ClaimAllPlan, ClaimAllScene } from "../../plans/types"
import { BELT_RULE, buildBelt } from "./belt"
import { RUN_RULE, runAmount, type RunBeat } from "./run"
import {
  CLAIM_ALL_WAIT_FROM_MS,
  emptyClaimAll,
  joinClaimAllScenes,
  pressClaimAll,
  releaseClaimAll,
  repeatTrack,
  shakeClaimAll,
  showClaimAll,
  startTrack,
} from "./shared"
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
/** 一關一拍：第二拍晚多久、之後每拍隔多久（ms） */
export const BEAT = { first: 350, gap: 190 }
/** 標籤換成 YOU HAVE WON!：最後一拍後多久、淡掉多久、多久後接上、接上多久（ms）、從多大 */
const WON = { lag: 260, outMs: 90, inAt: 60, inMs: 120, from: 0.9 }

/** 窗升上來 */
const RISE_EASE = defineTrackEase(0.18, 0.85, 0.25, 1)

/** 最後一拍之後多久，YOU HAVE WON! 完整出現（ms） */
export const STACK_WON_MS = WON.lag + WON.inAt + WON.inMs

/** 領到後多久看到總額：第三拍 & 多久可以按 CONFIRM：窗快到位（ms） */
export const STACK_LAGS = { read: BEAT.first + BEAT.gap, confirm: 200 }

/** 給開發看的規則：窗要拆成幾層 */
export const STACK_SPLIT_RULE = `- 金額要跟窗的圖分開：脹一下時只有金額在動；升上來與離開時整個窗一起動`

/** 給開發看的規則：開窗那一段 */
export const STACK_RULE = `- 窗從畫面下緣升上來，全程不透明
- 金額一關一關往上加：第 1 關跟著窗一起出現，領到後 ${BEAT.first} 加完第 2 關，再 ${BEAT.gap} 加完第 3 關
${RUN_RULE}
- YOU HAVE WON! 的位置先放等級標籤，加到哪一關，那一關就滑到正中間放大；最後一拍過 ${WON.lag} 換成 YOU HAVE WON!
${BELT_RULE}
- 超過 3 關時每一拍隔多久，看「逐關加總」那張卡的時間表
- 只有 1 關就一開始便是總額，不放標籤
${STACK_SPLIT_RULE}`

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

/** 領到 → 窗升上來，金額一路加成總額 → 換成 YOU HAVE WON!；標籤由外面自己接，leave 是標籤怎麼退場 */
export const raiseStack = (at: number, beats: RunBeat[]) => {
  const { x, scale, chars } = runAmount(beats)
  const settled = putDown(at, PUT_DOWN.claimed)
  const wonAt = beats[beats.length - 1].ms + WON.lag
  const leave: TrackKey[] = [
    [wonAt, 1],
    [wonAt + WON.outMs, 0],
  ]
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
  }
  return { scene, leave }
}

/** 領到 → 窗升上來，金額一關一拍加成總額，加到哪一關那一顆標籤就滑到正中間 */
export const openStack = (at: number, shares: number[]): ClaimAllScene => {
  const beats = shares.map((_, index) => ({
    ms: at + (index ? BEAT.first + BEAT.gap * (index - 1) : 0),
    value: sum(shares.slice(0, index + 1)),
  }))
  const { scene, leave } = raiseStack(at, beats)
  // 只有一筆就沒有東西要加，不放標籤
  if (beats.length < 2) return scene
  return { ...scene, levels: buildBelt(map(beats, "ms"), leave) }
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
