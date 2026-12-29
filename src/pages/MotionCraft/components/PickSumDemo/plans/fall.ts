import { TRACK_EASE } from "../../../tracks"
import { getSumBonusSpot, SUM_BOOST_SPOT, SUM_TOTAL_SPOT } from "../constants"
import { fitSumScale, SUM_EASE, SUM_MAX_WIDTH, toSumMotion } from "./shared"
import type { SumWayPlan } from "./types"

const { step, out, inOut, backOut } = TRACK_EASE

/** 獎金離開格子的時刻（ms） */
const LEAVE_LAG = 150
/** 砸中加碼的時刻、黏住多久（ms） */
const HIT_LAG = 340
const HOLD_MS = 110
/** 總額往下掉多久、放大停多久、縮回原本大小多久（ms） */
const FALL_MS = 150
const SHOW_MS = 330
const BACK_MS = 170
/** 落地時總額多大，落地彈起時會再大一點（倍） */
const LAND = { scale: 1.9, over: 1.16 }
/** 總額變出來時，中心離窗的左緣最多到哪（px） */
const RIGHT_EDGE = 370

/** 穿過加成：獎金掉下來 → 砸進 +80% 變成總額 → 掉到定位 */
export const SUM_FALL: SumWayPlan = {
  build: (at, amount) => {
    const { totalWidth } = amount
    const bonus = getSumBonusSpot(amount)
    const hit = {
      x: Math.min(SUM_BOOST_SPOT.x, RIGHT_EDGE - totalWidth * 0.88),
      y: SUM_BOOST_SPOT.y,
    }
    const size = fitSumScale(LAND.scale, totalWidth * LAND.over)
    const { x, y } = SUM_TOTAL_SPOT
    const leaveAt = at + LEAVE_LAG
    const hitAt = at + HIT_LAG
    const goAt = hitAt + HOLD_MS
    const landAt = goAt + FALL_MS
    const backAt = landAt + SHOW_MS
    const doneAt = backAt + BACK_MS
    return {
      motions: {
        // 掉走 → 空著 → 落地那一下補上總額
        bonus: toSumMotion([
          [0, { opacity: 1, scale: 1 }],
          [leaveAt, { opacity: 0, scale: 1.5 }, step],
          [landAt + 61, { opacity: 1, scale: 1.5 }, step],
          [landAt + 240, { scale: 1 }, out],
        ]),
        flyBonus: toSumMotion([
          [0, { opacity: 0 }],
          [leaveAt, { opacity: 1 }, step],
          [leaveAt, { ...bonus, scale: 1, scaleY: 1 }],
          [leaveAt + 90, { ...bonus, y: bonus.y - 9, scale: 1.3 }, out],
          [leaveAt + 90, { scaleY: 1 }],
          [hitAt, { ...hit, scale: 1.3, scaleY: 1.12 }, SUM_EASE.hit],
          [hitAt, { opacity: 0 }, step],
        ]),
        boost: toSumMotion([
          [0, { opacity: 1, scale: 1 }],
          [hitAt, { opacity: 0, scale: 0.4 }, step],
          [goAt + 40, { opacity: 0, scale: 0.4 }],
          [goAt + 120, { opacity: 1 }, out],
          [goAt + 200, { scale: 1 }, backOut],
        ]),
        total: toSumMotion([
          [0, { opacity: 0 }],
          [hitAt, { opacity: 1 }, step],
          [hitAt, { x: hit.x, y: hit.y + 8, scaleX: 1.75, scaleY: 1 }],
          [hitAt + 60, { y: hit.y - 3, scaleX: 1.45, scaleY: 1.6 }, out],
          [goAt, { ...hit, y: hit.y - 6, scaleX: 1.55, scaleY: 1.55 }, inOut],
          [
            landAt,
            { x, y: y - 3, scaleX: size * 0.98, scaleY: size * 1.12 },
            SUM_EASE.hit,
          ],
          [landAt + 40, { y: y + 3, scaleX: size * 1.14, scaleY: size * 0.8 }],
          [
            landAt + 130,
            { y: y - 9, scaleX: size * 0.98, scaleY: size * 1.05 },
            out,
          ],
          [landAt + 210, { y: y - 4, scaleX: size, scaleY: size }, inOut],
          [backAt, { y: y - 4, scaleX: size, scaleY: size }],
          [doneAt, { y, scaleX: 1, scaleY: 1 }, inOut],
        ]),
        veil: toSumMotion([
          [goAt, { opacity: 0 }],
          [landAt, { opacity: 0.6 }, out],
          [backAt - 40, { opacity: 0.72 }],
          [doneAt - 20, { opacity: 0 }, inOut],
        ]),
        cards: toSumMotion([
          [landAt, { y: 0 }],
          [landAt + 40, { y: -7 }, out],
          [landAt + 160, { y: 0 }, inOut],
        ]),
        confirm: toSumMotion([
          [landAt, { y: 0 }],
          [landAt + 40, { y: 6 }, out],
          [landAt + 200, { y: 0 }, backOut],
        ]),
      },
      bursts: [
        { at: hitAt, ...hit, count: 6, reach: 64, flat: 0.7, ms: 280 },
        {
          at: landAt,
          x,
          y,
          count: 12,
          reach: 150,
          flat: 0.42,
          ms: 440,
          ring: 2,
        },
      ],
      shots: [],
      swap: { at: hitAt, ms: 0 },
      seenAt: hitAt,
      confirmAt: landAt + 40,
      doneAt,
    }
  },
  rule: `- 獎金從上面那格掉下來，那一格空著，落地後才補上總額
- 砸進加碼的那一刻，獎金與 +80% 同時消失、變成總額，黏住 ${HOLD_MS} 才往下掉
- 總額落地時壓扁再彈起來，兩張牌往上彈 7px，CONFIRM 往下壓 6px
- 總額放大停 ${SHOW_MS} 讓人看清楚，再縮回設計稿原本的大小
- 壓暗只蓋牌與結果的大字，不蓋金額與 CONFIRM
- 金額長的時候：總額放大後最寬 ${SUM_MAX_WIDTH}px；在加碼那格變出來時往左讓，不超出窗的右邊`,
}
