import { TRACK_EASE } from "../../../tracks"
import { SUM_CENTER, SUM_TOTAL_SPOT } from "../constants"
import { fitSumScale, SUM_EASE, SUM_MAX_WIDTH, toSumMotion } from "./shared"
import type { SumFrame, SumWayPlan } from "./types"

const { out, inOut } = TRACK_EASE

/** 先看上面兩格：對準哪裡、放到多大、放在畫面的哪裡（px） */
const LOOK_UP = { at: { x: 262, y: 160 }, scale: 1.5, to: { x: 202, y: 213 } }
/** 再看下面的總額：對準哪裡、放到多大、放在畫面的哪裡（px） */
const LOOK_DOWN = {
  at: { x: 184, y: 438 },
  scale: 1.6,
  to: { x: 184, y: 335 },
}
/** 總額從多大拍下來 */
const STAMP = 2.3
/** 總額拍上去的時刻（ms） */
const HIT_LAG = 875

type Shot = {
  /** 對準窗裡的哪一點 */
  at: { x: number; y: number }
  scale: number
  /** 那一點放在畫面的哪裡 */
  to: { x: number; y: number }
}

/** 鏡頭對準某一點 → 整個窗要移多少、放多大 */
const aim = ({ at, scale, to }: Shot): SumFrame[1] => ({
  x: to.x - SUM_CENTER.x - (at.x - SUM_CENTER.x) * scale,
  y: to.y - SUM_CENTER.y - (at.y - SUM_CENTER.y) * scale,
  scale,
})

/** 上面那格脹一下 */
const punch = (from: number, scale: number) =>
  toSumMotion([
    [from, { scale: 1 }],
    [from + 70, { scale }, out],
    [from + 230, { scale: 1 }, inOut],
  ])

/** 鏡頭帶路：推近上面兩格 → 滑到下面 → 總額拍上去 → 拉回全景 */
export const SUM_CAMERA: SumWayPlan = {
  build: (at, { totalWidth }) => {
    const stamp = fitSumScale(STAMP, totalWidth * LOOK_DOWN.scale)
    const hitAt = at + HIT_LAG
    const doneAt = at + 1330
    const home = { x: 0, y: 0, scale: 1 }
    return {
      motions: {
        window: toSumMotion([
          [at + 170, home],
          [at + 400, aim(LOOK_UP), inOut],
          [at + 600, aim({ ...LOOK_UP, at: { x: 262, y: 164 }, scale: 1.54 })],
          [at + 830, aim(LOOK_DOWN), SUM_EASE.pan],
          [
            at + 905,
            aim({ ...LOOK_DOWN, scale: 1.61, to: { x: 184, y: 342 } }),
          ],
          [at + 1010, aim(LOOK_DOWN), out],
          [doneAt, home, SUM_EASE.pan],
        ]),
        bonus: punch(at + 340, 1.22),
        boost: punch(at + 470, 1.35),
        total: toSumMotion([
          [at + 790, { opacity: 0, ...SUM_TOTAL_SPOT, scale: stamp }],
          [at + 815, { opacity: 1, scale: stamp * 0.91 }, SUM_EASE.hit],
          [hitAt, { scale: 0.88 }, SUM_EASE.hit],
          [at + 960, { scale: 1.14 }, out],
          [at + 1090, { scale: 1 }, inOut],
        ]),
      },
      bursts: [
        {
          at: hitAt,
          ...SUM_TOTAL_SPOT,
          count: 12,
          reach: 128,
          flat: 0.62,
          ms: 520,
          ring: 1.8,
        },
      ],
      shots: [],
      swap: { at: at + 1000, ms: 180 },
      seenAt: at + 815,
      confirmAt: at + 1150,
      doneAt,
    }
  },
  rule: `- 動的是整個窗，不是字：先放大 ${LOOK_UP.scale} 倍對準上面兩格，再放大 ${LOOK_DOWN.scale} 倍滑到下面，最後拉回全景
- 鏡頭停在上面時，獎金與加碼依序脹一下，先看獎金再看加碼
- 鏡頭到下面的那一刻，總額從大拍小，整個窗跟著往下震 7px
- 總額要疊在 CONFIRM 上面，拍下來時才不會被蓋住
- 金額長的時候：總額連同鏡頭放大後最寬 ${SUM_MAX_WIDTH}px，超過就從小一點的倍數拍下來`,
}
