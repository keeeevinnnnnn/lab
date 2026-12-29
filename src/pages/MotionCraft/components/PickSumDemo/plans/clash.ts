import { TRACK_EASE } from "../../../tracks"
import {
  getSumBonusSpot,
  SUM_BOOST_SPOT,
  SUM_CENTER,
  SUM_TOTAL_SPOT,
} from "../constants"
import { fitSumScale, SUM_EASE, SUM_MAX_WIDTH, toSumMotion } from "./shared"
import type { SumWayPlan } from "./types"

const { step, out, inOut } = TRACK_EASE

/** 在多高的地方對撞（px） */
const HIT_Y = 300
/** 壓多暗 */
const DARK = 0.76
/** 獎金、加碼各從第幾毫秒離開格子 */
const LEAVE = { bonus: 180, boost: 230 }
/** 兩邊站到中間時多大、獎金的右緣離中線多遠（px）、獎金最寬多寬（px） */
const STAND = { scale: 1.9, gap: 12.5, maxWidth: 145 }
/** 對撞前各往外拉開多少（px） */
const PULL = 24
/** 撞上的時刻（ms） */
const HIT_LAG = 680
/** 總額爆出來多大 */
const PEAK = 3.55
/** 總額砸回原位的時刻（ms） */
const LAND_LAG = 1010

/** 燈暗相撞：燈暗 → 獎金與加碼飛到中間對撞 → 撞出總額 → 燈亮，總額砸回原位 */
export const SUM_CLASH: SumWayPlan = {
  build: (at, amount) => {
    const { bonusWidth, totalWidth } = amount
    const bonus = getSumBonusSpot(amount)
    const boost = SUM_BOOST_SPOT
    const { x: middle } = SUM_CENTER
    const standScale = fitSumScale(STAND.scale, bonusWidth, STAND.maxWidth)
    /** 獎金再放大、再縮小時照這個比例 */
    const bonusSize = standScale / STAND.scale
    const standX = middle - STAND.gap - (bonusWidth * standScale) / 2
    /** 總額太長就照比例縮小 */
    const totalSize = fitSumScale(PEAK, totalWidth) / PEAK
    const hitAt = at + HIT_LAG
    const landAt = at + LAND_LAG
    const doneAt = at + 1210
    return {
      motions: {
        dark: toSumMotion([
          [at + 170, { opacity: 0 }],
          [at + 380, { opacity: DARK }, out],
          [at + 880, { opacity: DARK }],
          [at + 1000, { opacity: 0 }, SUM_EASE.hit],
        ]),
        flyBonus: toSumMotion([
          [0, { opacity: 0 }],
          [at + LEAVE.bonus, { opacity: 1 }, step],
          [at + LEAVE.bonus, { ...bonus, scale: 1 }],
          [at + 235, { ...bonus, y: bonus.y - 7, scale: 1.15 }, out],
          [
            at + 430,
            { x: standX, y: HIT_Y, scale: standScale, tilt: 0 },
            inOut,
          ],
          [
            at + 580,
            { x: standX - PULL, y: HIT_Y, scale: 1.95 * bonusSize, tilt: -4 },
            out,
          ],
          [
            hitAt,
            { x: middle - 24, y: HIT_Y, scale: 2.1 * bonusSize, tilt: 3 },
            SUM_EASE.hit,
          ],
          [hitAt, { opacity: 0 }, step],
        ]),
        flyBoost: toSumMotion([
          [0, { opacity: 0 }],
          [at + LEAVE.boost, { opacity: 1 }, step],
          [at + LEAVE.boost, { ...boost, scale: 1 }],
          [at + 285, { ...boost, y: boost.y - 7, scale: 1.15 }, out],
          [
            at + 470,
            { x: middle + 84, y: HIT_Y, scale: STAND.scale, tilt: 0 },
            inOut,
          ],
          [at + 580, { x: middle + 104, y: HIT_Y, scale: 1.95, tilt: 4 }, out],
          [
            hitAt,
            { x: middle + 26, y: HIT_Y, scale: 2.1, tilt: -3 },
            SUM_EASE.hit,
          ],
          [hitAt, { opacity: 0 }, step],
        ]),
        total: toSumMotion([
          [0, { opacity: 0 }],
          [hitAt, { opacity: 1 }, step],
          [hitAt, { x: middle, y: HIT_Y, scale: 1.7 * totalSize }],
          [at + 750, { scale: PEAK * totalSize }, out],
          [at + 840, { y: HIT_Y, scale: 3.2 * totalSize }, inOut],
          [at + 900, { y: HIT_Y - 6, scale: 3.3 * totalSize }],
          [landAt, { ...SUM_TOTAL_SPOT, scale: 0.9 }, SUM_EASE.hit],
          [at + 1090, { scale: 1.16 }, out],
          [doneAt, { scale: 1 }, inOut],
        ]),
        cards: toSumMotion([
          [landAt, { y: 0 }],
          [at + 1040, { y: 4 }],
          [at + 1150, { y: 0 }, out],
        ]),
      },
      bursts: [
        {
          at: hitAt,
          x: middle,
          y: HIT_Y,
          count: 12,
          reach: 157,
          flat: 0.62,
          ms: 520,
          ring: 2.2,
        },
      ],
      shots: [],
      swap: { at: at + 1020, ms: 180 },
      seenAt: hitAt,
      confirmAt: at + 1120,
      doneAt,
    }
  },
  rule: `- 整個窗先壓暗（黑 ${DARK * 100}%），連結果的大字與 CONFIRM 都蓋住，只留飛的字
- 獎金與加碼是從上面兩格複製出來的，原本那兩格的字留著不動
- 兩邊在窗裡 ${HIT_Y}px 高的地方各站一邊，先往外拉開 ${PULL}px 再對撞
- 撞上的那一刻：兩邊同時消失、總額同時出現、星星噴開、圈擴出去，四件事同一刻
- 總額爆到 ${PEAK} 倍，再砸回設計稿原本的位置與大小；砸到的那一刻燈剛好全亮，兩張牌往下震 4px
- 金額長的時候：獎金放大後最寬 ${STAND.maxWidth}px，總額放大後最寬 ${SUM_MAX_WIDTH}px，超過就照比例縮小`,
}
