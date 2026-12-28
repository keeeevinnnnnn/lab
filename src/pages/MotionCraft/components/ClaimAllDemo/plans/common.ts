import { TRACK_EASE, type TrackKey } from "../../../tracks"
import {
  CLAIM_ALL_ROLL_STEPS,
  getClaimAllChars,
  getClaimAllCharStep,
  getClaimAllGlyphScale,
} from "../constants"
import type { ClaimAllMotion, ClaimAllPlan } from "./types"
import { formatThousand } from "@/utils/tool"
import { mapValues, range, sumBy } from "lodash"

/** 看得到金額、也能按 CONFIRM 之後，當作過多久按下去（ms） */
export const CLAIM_ALL_PRESS_LAG_MS = 500
/** 關窗後，後端多久把任務卡與待領金額更新回來（ms） */
export const CLAIM_ALL_REFRESH_MS = 300
/** 看板與入口的金額跑一次要多久（ms） */
export const CLAIM_ALL_ROLL_MS = 600
/** 看板金額脹一下要多久（ms） */
const PUNCH_MS = 400
/** 沒領到的提示淡入多久、出現後多久算播完（ms） */
const TOAST = { ms: 200, stayMs: 1000 }

/** 看板或入口的金額從第一格跑到最後一格 */
export const rollClaimAll = (
  at: number,
  ms = CLAIM_ALL_ROLL_MS,
): TrackKey[] => [
  [0, 0],
  ...range(1, CLAIM_ALL_ROLL_STEPS + 1).map((index): TrackKey => [
    at + (ms / CLAIM_ALL_ROLL_STEPS) * index,
    index,
    TRACK_EASE.step,
  ]),
]

/** 看板的金額往上加時脹一下 */
export const punchClaimAll = (at: number): TrackKey[] => [
  [at, 1],
  [at + PUNCH_MS * 0.4, 1.22, TRACK_EASE.out],
  [at + PUNCH_MS * 0.75, 0.98, TRACK_EASE.out],
  [at + PUNCH_MS, 1, TRACK_EASE.out],
]

/** 窗裡的金額換了幾次數字：每一次各個字停在哪、還沒用到的位數收起來，₱ 跟著靠過去；最後一次是完整的金額 */
export const countClaimAll = (counts: { ms: number; value: number }[]) => {
  const amount = counts[counts.length - 1].value
  const chars = getClaimAllChars(amount)
  const glyphScale = getClaimAllGlyphScale(amount)
  const frames = counts.map(({ ms, value }) => {
    const text = formatThousand(value, 0)
    return {
      ms,
      text,
      /** 還沒用到的位數一共多寬（px） */
      gap:
        glyphScale *
        sumBy(chars.slice(1, chars.length - text.length), getClaimAllCharStep),
    }
  })
  /** 每一次換數字時的值 → 一條軌道，值沒變的不寫 */
  const toKeys = (read: (frame: (typeof frames)[number]) => number) =>
    frames.reduce<TrackKey[]>((keys, frame) => {
      const value = read(frame)
      if (keys.at(-1)?.[1] === value) return keys
      return [...keys, [frame.ms, value, TRACK_EASE.step]]
    }, [])

  return {
    shift: toKeys(({ gap }) => -gap / 2),
    chars: chars.map((char, index): ClaimAllMotion => {
      if (!index) return { x: toKeys(({ gap }) => gap) }
      /** 從右邊數過來第幾個字 */
      const place = chars.length - index
      const opacity = toKeys(({ text }) => (place <= text.length ? 1 : 0))
      if (char === ",") return { opacity }
      return {
        opacity,
        row: toKeys(({ text }) => Number(text.at(-place) ?? 0)),
      }
    }),
  }
}

/** 沒領到：不開窗，跳提示，按鈕可以再按 */
export const buildFailedPlan = (
  failAt: number,
  parts: ClaimAllPlan["parts"] = {},
): ClaimAllPlan => ({
  parts: {
    ...parts,
    toast: {
      ...parts.toast,
      opacity: [
        [failAt, 0],
        [failAt + TOAST.ms, 1, TRACK_EASE.out],
      ],
    },
  },
  closeAt: failAt,
  endAt: failAt + TOAST.stayMs,
})

/** 減少動態：只留淡入淡出，會跑的金額直接換成最後一格 */
const calmMotion = ({ opacity, row }: ClaimAllMotion): ClaimAllMotion => {
  const rowEnd = row?.at(-1)
  if (!rowEnd) return { opacity }
  const [doneAt, last] = rowEnd
  return {
    opacity,
    row: [
      [0, 0],
      [doneAt, last, TRACK_EASE.step],
    ],
  }
}

/** 系統設定減少動態時：只留淡入淡出，金額一出現就是完整的，看板與入口直接換成新的 */
export const calmClaimAllPlan = (plan: ClaimAllPlan): ClaimAllPlan => ({
  ...plan,
  parts: mapValues(plan.parts, (motion) => calmMotion(motion ?? {})),
  chars: [],
})
