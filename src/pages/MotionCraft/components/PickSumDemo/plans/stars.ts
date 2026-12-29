import { TRACK_EASE } from "../../../tracks"
import { SUM_BOOST_SPOT, SUM_SHOT_COUNT, SUM_TOTAL_SPOT } from "../constants"
import { fitSumScale, SUM_EASE, SUM_MAX_WIDTH, toSumMotion } from "./shared"
import type { SumFrame, SumShot, SumWayPlan } from "./types"
import { range } from "lodash"

const { step, out, inOut, backOut, quadIn } = TRACK_EASE

/** 獎金在下面出現：第幾毫秒、多久 */
const SHOW = { lag: 130, ms: 140 }
/** 第一顆星第幾毫秒射出、每顆隔多久、一顆飛多久 */
const SHOT = { lag: 230, gap: 28, ms: 230 }
/** 全部灌滿時比原本大多少，每到一顆再多脹一下 */
const GROW = { full: 0.6, punch: 0.14 }
/** 灌滿後停多久、縮回原本大小多久（ms） */
const HOLD_MS = 300
const BACK_MS = 170
/** 爆開後停在多大 */
const PEAK = 1.9
/** 加碼那格蓄力脹到多大，射的時候在哪兩個大小之間抖 */
const CHARGE = { scale: 1.35, shake: [1.14, 1.32] }

/** 每顆星的弧線往旁邊鼓多少、落在總額哪裡（px），錯開才不會疊成一條 */
const getShotDrift = (index: number) => ({
  bow: (index % 2 ? 46 : -10) + ((index % 3) - 1) * 17,
  land: ((index * 37) % 50) - 25,
})

/** 星星灌滿：獎金先站好 → +80% 射出十二顆星 → 每到一顆漲一截 → 灌滿爆開 */
export const SUM_STARS: SumWayPlan = {
  build: (at, { totalWidth }) => {
    const { x, y } = SUM_TOTAL_SPOT
    const source = { x: SUM_BOOST_SPOT.x + 4, y: SUM_BOOST_SPOT.y }
    const size = fitSumScale(PEAK, totalWidth * 1.16)
    const showAt = at + SHOW.lag
    const chargeAt = at + SHOT.lag
    const shots = range(SUM_SHOT_COUNT).map((index): SumShot => {
      const from = chargeAt + SHOT.gap * index
      const hitAt = from + SHOT.ms
      const { bow, land } = getShotDrift(index)
      const far = x + land - source.x
      return {
        at: from,
        hitAt,
        x: [
          [from, source.x],
          [from + SHOT.ms * 0.45, source.x + far * 0.35 + bow, out],
          [hitAt, source.x + far, SUM_EASE.hit],
        ],
        y: [
          [from, source.y],
          [hitAt, y, quadIn],
        ],
      }
    })
    const hits = shots.map(({ hitAt }) => hitAt)
    const fullAt = hits[hits.length - 1]
    const backAt = fullAt + HOLD_MS
    const doneAt = backAt + BACK_MS
    /** 每到一顆：脹一下，再收到這一截該有的大小 */
    const grows = hits.slice(0, -1).flatMap((hitAt, index): SumFrame[] => {
      const scale = 1 + (GROW.full * (index + 1)) / SUM_SHOT_COUNT
      return [
        [hitAt, { scale: scale + GROW.punch }, step],
        [hitAt + SHOT.gap - 2, { scale }, out],
      ]
    })
    return {
      motions: {
        boost: toSumMotion([
          [chargeAt - 90, { scale: 1 }],
          [chargeAt, { scale: CHARGE.scale }, out],
          ...shots.map((shot, index): SumFrame => [
            shot.at + SHOT.gap / 2,
            { scale: CHARGE.shake[index % 2] },
          ]),
          [chargeAt + SHOT.gap * SUM_SHOT_COUNT + 120, { scale: 1 }, inOut],
        ]),
        total: toSumMotion([
          [showAt, { opacity: 0, x, y, scale: 0.5 }],
          [showAt + SHOW.ms / 2, { opacity: 1 }],
          [showAt + SHOW.ms, { scale: 1 }, backOut],
          ...grows,
          [fullAt, { y, scale: 1.75 * (size / PEAK) }, step],
          [fullAt + 70, { y: y - 6, scale: size * 1.16 }, out],
          [fullAt + 170, { y: y - 4, scale: size }, inOut],
          [backAt, { y: y - 4, scale: size }],
          [doneAt, { y, scale: 1 }, inOut],
        ]),
        veil: toSumMotion([
          [chargeAt, { opacity: 0 }],
          [fullAt, { opacity: 0.6 }, inOut],
          [backAt - 40, { opacity: 0.72 }],
          [doneAt - 20, { opacity: 0 }, inOut],
        ]),
      },
      bursts: [
        {
          at: fullAt,
          x,
          y,
          count: 12,
          reach: 150,
          flat: 0.42,
          ms: 440,
          ring: 2,
        },
      ],
      shots,
      totalStep: [
        [0, 0],
        ...hits.map((hitAt, index): [number, number, typeof step] => [
          hitAt,
          index + 1,
          step,
        ]),
      ],
      swap: { at: fullAt + 40, ms: 180 },
      seenAt: fullAt,
      confirmAt: fullAt + 30,
      doneAt,
    }
  },
  rule: `- 原本的獎金先在下面設計稿的位置出現，加碼那格蓄力脹到 ${CHARGE.scale} 倍
- 加碼那格射出 ${SUM_SHOT_COUNT} 顆星，每 ${SHOT.gap} 一顆，每顆飛 ${SHOT.ms}，走弧線
- 每到一顆，金額漲「差額 ÷ ${SUM_SHOT_COUNT}」，同時脹一下、大一點；最後一顆到的那一刻剛好是總額
- 灌滿後爆開、停 ${HOLD_MS}，再縮回設計稿原本的大小
- 星星與噴開的星星是同一張圖，沒有新圖
- 金額長的時候：總額放大後最寬 ${SUM_MAX_WIDTH}px，超過就照比例縮小`,
}
