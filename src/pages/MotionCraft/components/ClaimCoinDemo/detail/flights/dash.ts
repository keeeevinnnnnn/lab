import { defineTrackEase, TRACK_EASE } from "../../../../tracks"
import {
  buildFlightOpacity,
  buildFlightSize,
  type FlightAim,
  type FlightWayPlan,
  readLaunch,
  SINK_MS,
} from "./common"

/** 起飛前沉多久（ms）、沉多深（px） */
const DIP = { ms: 130, y: 18 }
/** 飛多久：固定的加上每根號 1px 的（ms） */
const FLY = { base: 150, perRoot: 9 }
/** 撞上去時多大 */
const LAND_SIZE = 0.8
/** 越衝越快 */
const EASE_RUSH = defineTrackEase(0.45, 0.05, 0.75, 0.7)

/** 蓄力直衝：往下沉、壓扁 → 正面朝前直直往上衝 → 從下面撞進金額 */
export const FLIGHT_DASH: FlightWayPlan<Pick<FlightAim, "amount">> = {
  build:
    ({ amount }) =>
    (move) => {
      const { leaveAt, y, size } = readLaunch(move)
      const dipAt = leaveAt + DIP.ms
      const distance = y + DIP.y - amount.y
      const flyMs = FLY.base + FLY.perRoot * Math.sqrt(distance)
      const landAt = dipAt + flyMs
      const goneAt = landAt + SINK_MS
      return {
        landAt,
        goneAt,
        x: [
          [0, 0],
          [dipAt, 0],
          [landAt, amount.x, EASE_RUSH],
        ],
        y: [
          ...move.y,
          [dipAt, y + DIP.y, TRACK_EASE.sine],
          [landAt, amount.y, EASE_RUSH],
          [goneAt, amount.y - 4, TRACK_EASE.quadOut],
        ],
        angle: move.angle,
        ...buildFlightSize(move, {
          size,
          dipAt,
          squash: [1.12, 0.84],
          stretch: [0.88, 1.16],
          shrinkAt: dipAt + flyMs * 0.6,
          landAt,
          landSize: LAND_SIZE,
        }),
        opacity: buildFlightOpacity(landAt),
      }
    },
  hit: { spot: "amount", kick: -6, punch: 1.32 },
  rule: `- 落點：看板金額的中心
- 起飛前用 ${DIP.ms} 往下沉 ${DIP.y}
- 飛 ${FLY.base} ＋ ${FLY.perRoot} × √距離，越衝越快，不減速；距離從沉到底的位置算到落點
- 途中不翻面，一直是正面`,
}
