import {
  defineTrackEase,
  readTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import {
  CLAIM_ALL_ROLL_MS,
  punchClaimAll,
  rollClaimAll,
} from "../../plans/common"
import type { ClaimAllScene } from "../../plans/types"
import { emptyClaimAll, hopTrack, startTrack } from "./shared"
import { range } from "lodash"

const { out } = TRACK_EASE

/** 窗往上走：先沉多少、再走多遠（px）、沉多久、一共多久（ms） */
const RISE = { dip: 8, y: 640, dipMs: 64, ms: 400 }
/** 壓暗比窗多走多遠（px），最後才整片離開畫面 */
const MASK_MORE = 160
/** 窗的下緣原本在哪（px） */
const WINDOW_BOTTOM = 561
/** 窗的下緣升過哪個高度（px），那一塊就換成已領：三張任務卡由上到下、入口；看板的金額是開始往上加 */
const PASS_AT = { cards: [370, 470, 540], panel: 240, total: 116 }

/** 窗往上走 */
const RISE_EASE = defineTrackEase(0.5, 0, 0.45, 1)

/** 按下 CONFIRM 之後，先沉一下再往上走 distance 那麼遠 */
const buildRise = (distance: number): TrackKey[] => [
  [0, 0],
  [RISE.dipMs, RISE.dip, out],
  [RISE.ms, -distance, RISE_EASE],
]
/** 窗現在在哪 */
const readRise = readTrack(buildRise(RISE.y))
/** 按下 CONFIRM 之後多久，窗的下緣升到某個高度（ms） */
const findPass = (height: number) =>
  range(RISE.dipMs, RISE.ms, 2).find(
    (ms) => WINDOW_BOTTOM + readRise(ms) <= height,
  ) ?? RISE.ms
/** 按下 CONFIRM 之後多久，看板的金額開始往上加（ms） */
const ROLL_LAG_MS = findPass(PASS_AT.total)

/** 按下 CONFIRM 之後各要多久（ms）：看板的金額加完、可以開下一個窗 */
export const LIFT_LAGS = {
  credit: ROLL_LAG_MS + CLAIM_ALL_ROLL_MS,
  next: ROLL_LAG_MS + CLAIM_ALL_ROLL_MS,
}

/** 給開發看的規則：關窗那一段 */
export const LIFT_RULE = `- 按 CONFIRM 後整個窗先往下沉 ${RISE.dip}px（${RISE.dipMs}，${out.text}），再往上走 ${RISE.y}px 離開（到 ${RISE.ms}，${RISE_EASE.text}）；窗裡的東西跟著一起走，金額不會留下來
- 壓暗跟著窗一起沉、一起往上，下緣接一段 120px 高、由暗到透明的漸層，不要露出一條硬邊
- 窗底升過看板的金額那一刻（按下後 ${ROLL_LAG_MS}），金額才在原地往上加：${CLAIM_ALL_ROLL_MS} 滾到新的數，前面快後面慢，同時脹一下。太早開始會被窗擋住
- 窗底升過哪一張任務卡，那一張就換成已領並輕跳一下；入口也一樣，由下往上
- 看板的金額加完，就可以開下一個窗`

/** 按 CONFIRM → 整個窗往上走，露出來的都已經是已領，看板的金額在原地往上加 */
export const closeLift = (at: number): ClaimAllScene => {
  const panelAt = at + findPass(PASS_AT.panel)
  const rollAt = at + ROLL_LAG_MS

  return {
    parts: {
      window: { y: startTrack(at, buildRise(RISE.y)) },
      mask: { y: startTrack(at, buildRise(RISE.y + MASK_MORE)) },
      total: { row: rollClaimAll(rollAt), scale: punchClaimAll(rollAt) },
      panel: { y: hopTrack(panelAt - 20, 8) },
      unclaimed: { row: emptyClaimAll(panelAt - 50) },
    },
    done: [
      [panelAt - 50, 0],
      [panelAt + 10, 1],
    ],
    cards: PASS_AT.cards.map((height) => {
      const passAt = at + findPass(height)
      return {
        y: hopTrack(passAt - 20, 10),
        done: [
          [passAt - 40, 0],
          [passAt + 20, 1],
        ],
      }
    }),
  }
}
