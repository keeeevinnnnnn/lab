import { defineTrackEase, readTrack, TRACK_EASE } from "../../../../tracks"
import { getClaimAllLanding } from "../../constants"
import type { ClaimAllScene } from "../../plans/types"
import {
  emptyClaimAll,
  hopTrack,
  joinClaimAllScenes,
  landClaimAll,
  startTrack,
} from "./shared"
import { range, sum } from "lodash"

const { out } = TRACK_EASE

/** 窗往上走：先沉多少、再走多遠（px）、沉多久、一共多久（ms） */
const RISE = { dip: 8, y: 640, dipMs: 64, ms: 400 }
/** 壓暗比窗多走多遠（px），最後才整片離開畫面 */
const MASK_MORE = 160
/** YOU HAVE WON! 與 CONFIRM 從哪一刻開始淡掉、淡多久（ms） */
const FADE = { at: 40, ms: 90 }
/** 窗的下緣原本在哪（px） */
const WINDOW_BOTTOM = 561
/** 窗的下緣升過哪個高度（px），那一塊就換成已領：三張任務卡由上到下、入口 */
const PASS_AT = { cards: [370, 470, 540], panel: 240 }
/** 金額在哪一刻送到看板、從哪一刻開始縮小（ms） */
const DELIVER = { ms: 345, shrinkAt: 120 }

/** 按下 CONFIRM 之後各要多久（ms）：錢進看板、可以開下一個窗 */
export const LIFT_LAGS = { credit: DELIVER.ms, next: DELIVER.ms + 190 }

/** 窗往上走 */
const RISE_EASE = defineTrackEase(0.5, 0, 0.45, 1)
/** 金額快到看板時慢下來 */
const DELIVER_EASE = defineTrackEase(0.5, 0, 0.32, 1)
/** 金額縮小、靠過去 */
const SHRINK_EASE = defineTrackEase(0.5, 0, 0.4, 1)

/** 給開發看的規則：關窗那一段 */
export const LIFT_RULE = `- 按 CONFIRM 後窗先往下沉 ${RISE.dip}px 再整片往上走，YOU HAVE WON! 與 CONFIRM 在路上淡掉
- 壓暗跟著窗一起沉、一起往上，下緣接一段 120px 高、由暗到透明的漸層，不要露出一條硬邊
- 金額一開始跟著窗走，${DELIVER.shrinkAt} 起慢下來縮小，在看板那一格停住，窗自己繼續往上；到位的同一刻換成看板自己的字
- 窗底升過哪一張任務卡，那一張就換成已領並輕跳一下；入口也一樣，由下往上
- 錢進看板之後 190，就可以開下一個窗`

/** 按 CONFIRM → 窗整片往上走，把金額放在看板，露出來的都已經是已領 */
export const closeLift = (at: number, shares: number[]): ClaimAllScene => {
  const amount = sum(shares)
  const { x, y, scale } = getClaimAllLanding(amount, "total")
  /** 先沉一下再往上走 distance 那麼遠 */
  const riseBy = (distance: number) =>
    startTrack(at, [
      [0, 0],
      [RISE.dipMs, RISE.dip, out],
      [RISE.ms, -distance, RISE_EASE],
    ])
  const rise = riseBy(RISE.y)
  const readRise = readTrack(rise)
  /** 窗的下緣升到某個高度的時刻 */
  const findPass = (height: number) =>
    range(at + RISE.dipMs, at + RISE.ms, 2).find(
      (ms) => WINDOW_BOTTOM + readRise(ms) <= height,
    ) ?? at + RISE.ms
  const panelAt = findPass(PASS_AT.panel)
  const creditAt = at + DELIVER.ms
  const fade = startTrack(at + FADE.at, [
    [0, 1],
    [FADE.ms, 0],
  ])

  return joinClaimAllScenes(
    {
      parts: {
        picture: { y: rise },
        mask: { y: riseBy(RISE.y + MASK_MORE) },
        won: { opacity: fade },
        confirm: { opacity: fade },
        amount: {
          x: startTrack(at, [
            [DELIVER.shrinkAt, 0],
            [DELIVER.ms, x, SHRINK_EASE],
          ]),
          y: startTrack(at, [
            [0, 0],
            [RISE.dipMs, RISE.dip, out],
            [DELIVER.ms, y, DELIVER_EASE],
          ]),
          scale: startTrack(at, [
            [DELIVER.shrinkAt, 1],
            [DELIVER.ms, scale, SHRINK_EASE],
          ]),
        },
        board: { y: hopTrack(creditAt + 10, 6) },
        panel: { y: hopTrack(panelAt - 20, 8) },
        unclaimed: { row: emptyClaimAll(panelAt - 50) },
      },
      done: [
        [panelAt - 50, 0],
        [panelAt + 10, 1],
      ],
      cards: PASS_AT.cards.map((height) => {
        const passAt = findPass(height)
        return {
          y: hopTrack(passAt - 20, 10),
          done: [
            [passAt - 40, 0],
            [passAt + 20, 1],
          ],
        }
      }),
    },
    landClaimAll(creditAt, amount),
  )
}
