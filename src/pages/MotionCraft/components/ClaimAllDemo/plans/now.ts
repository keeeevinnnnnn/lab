import { TRACK_EASE, type TrackKey } from "../../../tracks"
import type { ClaimAllAsk } from "../constants"
import {
  buildFailedPlan,
  CLAIM_ALL_PRESS_LAG_MS,
  CLAIM_ALL_REFRESH_MS,
  CLAIM_ALL_ROLL_MS,
  countClaimAll,
  rollClaimAll,
} from "./common"
import type { ClaimAllPlan } from "./types"
import { range, sum } from "lodash"

const { step, out, inOut, backOut, power3Out } = TRACK_EASE

/** 領到之後，後面壓暗：晚多久、多久（ms） */
const MASK = { lag: 50, ms: 300 }
/** 窗彈出來：晚多久、多久（ms） */
const WINDOW = { lag: 100, ms: 300 }
/** 金額：晚多久出現、淡入多久（ms）、從下面多遠（px） */
const AMOUNT = { lag: 450, ms: 250, y: 8 }
/** 金額從 0 跑到底要多久（ms）、換幾次數字 */
const COUNT = { ms: 900, steps: 45 }
/** YOU HAVE WON!：金額停下來多久後擦出來、擦多久（ms） */
const WON = { lag: 150, ms: 450 }
/** CONFIRM：YOU HAVE WON! 擦完多久後彈出來、多久（ms） */
const CONFIRM = { lag: 100, ms: 300 }
/** 關窗要多久（ms） */
const CLOSE_MS = 200
/** 看板金額脹一下要多久（ms） */
const PUNCH_MS = 400

/** 金額從 0 往上加，前面快後面慢 */
const countUp = (amount: number, at: number) =>
  countClaimAll(
    range(COUNT.steps + 1).map((index) => {
      const done = index / COUNT.steps
      return { ms: at + COUNT.ms * done, value: amount * out(done) }
    }),
  )

/** 現在這版：領到才開窗 → 金額從 0 跑上去 → YOU HAVE WON! → 才出現 CONFIRM → 關窗，看板加上去 */
export const buildNowPlan = ({
  replyMs,
  shares,
  isClaimed,
}: ClaimAllAsk): ClaimAllPlan => {
  if (!isClaimed) return buildFailedPlan(replyMs)

  const windowAt = replyMs + WINDOW.lag
  const amountAt = replyMs + AMOUNT.lag
  const readAt = amountAt + COUNT.ms
  const wonAt = readAt + WON.lag
  const confirmAt = wonAt + WON.ms + CONFIRM.lag
  const closeAt = confirmAt + CLAIM_ALL_PRESS_LAG_MS
  const refreshAt = closeAt + CLAIM_ALL_REFRESH_MS
  const { shift, chars } = countUp(sum(shares), amountAt)
  /** 後端更新回來的那一刻，按鈕全部換成已領 */
  const done: TrackKey[] = [
    [0, 0],
    [refreshAt, 1, step],
  ]

  return {
    parts: {
      mask: {
        opacity: [
          [replyMs + MASK.lag, 0],
          [replyMs + MASK.lag + MASK.ms, 0.5, out],
          [closeAt, 0.5],
          [closeAt + MASK.ms, 0, out],
        ],
      },
      window: {
        opacity: [
          [windowAt, 0],
          [windowAt + WINDOW.ms, 1, backOut],
          [closeAt, 1],
          [closeAt + CLOSE_MS, 0, inOut],
        ],
        scale: [
          [windowAt, 0.5],
          [windowAt + WINDOW.ms, 1, backOut],
          [closeAt, 1],
          [closeAt + CLOSE_MS, 0.5, inOut],
        ],
      },
      amount: {
        opacity: [
          [amountAt, 0],
          [amountAt + AMOUNT.ms, 1, out],
        ],
        x: shift,
        y: [
          [amountAt, AMOUNT.y],
          [amountAt + AMOUNT.ms, 0, out],
        ],
      },
      won: {
        wipe: [
          [wonAt, 0],
          [wonAt + WON.ms, 1, power3Out],
        ],
      },
      confirm: {
        opacity: [
          [confirmAt, 0],
          [confirmAt + CONFIRM.ms, 1, backOut],
        ],
        y: [
          [confirmAt, 10],
          [confirmAt + CONFIRM.ms, 0, backOut],
        ],
        scale: [
          [confirmAt, 0.6],
          [confirmAt + CONFIRM.ms, 1, backOut],
        ],
      },
      total: {
        row: rollClaimAll(closeAt),
        scale: [
          [closeAt, 1],
          [closeAt + PUNCH_MS * 0.4, 1.22, out],
          [closeAt + PUNCH_MS * 0.75, 0.98, out],
          [closeAt + PUNCH_MS, 1, out],
        ],
      },
      unclaimed: { row: rollClaimAll(refreshAt) },
    },
    chars,
    done,
    cards: shares.map(() => ({ done })),
    readAt,
    confirmAt,
    closeAt,
    creditAt: closeAt + CLAIM_ALL_ROLL_MS,
    nextAt: refreshAt,
    endAt: refreshAt + 900,
  }
}
