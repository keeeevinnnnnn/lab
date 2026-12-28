import { defineTrackEase, TRACK_EASE } from "../../../tracks"
import {
  buildFlightOpacity,
  buildFlightSize,
  type FlightWayPlan,
  getTossMs,
  readLaunch,
  SINK_MS,
} from "../../ClaimCoinDemo/detail/flights/common"

/** 起飛前沉多久（ms）、沉多深（px） */
const DIP = { ms: 90, y: 10 }
/** 最高點比金額高多少（px） */
const OVER = 92
/** 每根號 1px 花多久（ms） */
const WEIGHT = 21
/** 飛的途中翻幾度 */
const TURN = 540
/** 掉進去時多大 */
const LAND_SIZE = 0.66
/** 往左至少繞開多遠（px） */
const BOW_MIN = 64
/** 金幣的中心離金額左緣多遠，才不會蓋到（px） */
const BOW_GAP = 26
/** 往上的路走到幾成時繞到最左邊 */
const BOW_AT = 0.62
/** 最後幾毫秒不再左右移動，直直落下 */
const STRAIGHT_MS = 40
/** 翻面：衝出去就開始翻，快到時慢下來 */
const EASE_TURN = defineTrackEase(0.3, 0.3, 0.6, 1)

/** 繞頂落入：沉一下 → 從金額左邊繞上去 → 過了看板頂端直直掉進金額 */
export const FLIGHT_LOOP: FlightWayPlan = {
  build:
    ({ amount, amountLeft }) =>
    (move) => {
      const { leaveAt, y, angle, size } = readLaunch(move)
      const dipAt = leaveAt + DIP.ms
      const topY = amount.y - OVER
      const { upMs, downMs } = getTossMs(y + DIP.y - topY, OVER, WEIGHT)
      const topAt = dipAt + upMs
      const landAt = topAt + downMs
      const goneAt = landAt + SINK_MS
      const bowX = Math.min(-BOW_MIN, amountLeft - BOW_GAP)
      return {
        landAt,
        goneAt,
        x: [
          [0, 0],
          [dipAt, 0],
          [dipAt + upMs * BOW_AT, bowX, TRACK_EASE.sine],
          [landAt - STRAIGHT_MS, amount.x, TRACK_EASE.sine],
        ],
        y: [
          ...move.y,
          [dipAt, y + DIP.y, TRACK_EASE.sine],
          [topAt, topY, TRACK_EASE.quadOut],
          [landAt, amount.y, TRACK_EASE.quadIn],
          [goneAt, amount.y + 3, TRACK_EASE.quadOut],
        ],
        angle: [
          ...move.angle,
          [dipAt, angle],
          [landAt, angle + TURN, EASE_TURN],
        ],
        ...buildFlightSize(move, {
          size,
          dipAt,
          squash: [1.07, 0.9],
          stretch: [0.92, 1.1],
          shrinkAt: topAt,
          landAt,
          landSize: LAND_SIZE,
        }),
        opacity: buildFlightOpacity(landAt),
      }
    },
  hit: { spot: "amount", kick: 5, punch: 1.28 },
  rule: `- 落點：看板金額的中心
- 起飛前用 ${DIP.ms} 往下沉 ${DIP.y}
- 最高點：比金額高 ${OVER}
- 往上花 ${WEIGHT} × √往上的距離，落下花 ${WEIGHT} × √${OVER}，遠近都用同一組數字
- 左右：往上走到 ${BOW_AT * 100}% 的時間時繞到最左邊，離領取鈕至少 ${BOW_MIN}，也要離金額左緣 ${BOW_GAP} 以上；之後繞回金額正上方，最後 ${STRAIGHT_MS} 直直落下
- 途中翻 ${TURN} 度，翻完是正面`,
}
