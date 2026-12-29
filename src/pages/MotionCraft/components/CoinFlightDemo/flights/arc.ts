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
/** 最高點比金幣堆高多少（px） */
const OVER = 58
/** 每根號 1px 花多久（ms） */
const WEIGHT = 22
/** 飛的途中翻幾度 */
const TURN = 540
/** 掉進去時多大，跟看板上的金幣差不多 */
const LAND_SIZE = 0.6
/** 往左：前面走得多，最後幾乎是直直落下 */
const EASE_SIDE = defineTrackEase(0.25, 0.4, 0.6, 1)
/** 翻面：衝出去就開始翻，快到時慢下來 */
const EASE_TURN = defineTrackEase(0.3, 0.3, 0.6, 1)

/** 弧線落袋：沉一下 → 往左上拋出去 → 過了最高點掉進金幣堆 */
export const FLIGHT_ARC: FlightWayPlan = {
  build:
    ({ pile }) =>
    (move) => {
      const { leaveAt, y, angle, size } = readLaunch(move)
      const dipAt = leaveAt + DIP.ms
      const topY = pile.y - OVER
      const { upMs, downMs } = getTossMs(y + DIP.y - topY, OVER, WEIGHT)
      const topAt = dipAt + upMs
      const landAt = topAt + downMs
      const goneAt = landAt + SINK_MS
      return {
        landAt,
        goneAt,
        x: [
          [0, 0],
          [dipAt, 0],
          [landAt, pile.x, EASE_SIDE],
        ],
        y: [
          ...move.y,
          [dipAt, y + DIP.y, TRACK_EASE.sine],
          [topAt, topY, TRACK_EASE.quadOut],
          [landAt, pile.y, TRACK_EASE.quadIn],
          [goneAt, pile.y + 3, TRACK_EASE.quadOut],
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
          shrinkAt: dipAt + upMs * 0.6,
          landAt,
          landSize: LAND_SIZE,
        }),
        opacity: buildFlightOpacity(landAt),
      }
    },
  hit: { spot: "pile", kick: 3, punch: 1.2 },
  rule: `- 落點：今日已領那一列最左邊那堆金幣的中心，不是數字
- 起飛前用 ${DIP.ms} 往下沉 ${DIP.y}
- 最高點：比落點高 ${OVER}
- 往上花 ${WEIGHT} × √往上的距離，落下花 ${WEIGHT} × √${OVER}，遠近都用同一組數字
- 左右：從沉到底走到碰到，一條曲線走完
- 途中翻 ${TURN} 度，翻完是正面`,
}
