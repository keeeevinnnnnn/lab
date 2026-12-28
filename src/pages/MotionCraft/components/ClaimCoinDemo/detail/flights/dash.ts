import { defineTrackEase, TRACK_EASE, type TrackKey } from "../../../../tracks"
import {
  buildFlightOpacity,
  buildFlightSize,
  type FlightAim,
  type FlightWayPlan,
  readLaunch,
  SINK_MS,
} from "./common"

/** 起飛前的下沉 */
type Dip = {
  /** 沉多久（ms） */
  ms: number
  /** 沉多深（px） */
  y: number
}

/** 飛多久：固定的加上每根號 1px 的（ms） */
const FLY = { base: 150, perRoot: 9 }
/** 撞上去時多大 */
const LAND_SIZE = 0.8
/** 越衝越快 */
const EASE_RUSH = defineTrackEase(0.45, 0.05, 0.75, 0.7)

/** 直衝：有下沉就先往下沉、壓扁 → 正面朝前直直往上衝 → 從下面撞進金額 */
const defineDash = (dip?: Dip): FlightWayPlan<Pick<FlightAim, "amount">> => ({
  build:
    ({ amount }) =>
    (move) => {
      const { leaveAt, y, size } = readLaunch(move)
      const { ms: dipMs, y: dipY } = dip ?? { ms: 0, y: 0 }
      const dipAt = leaveAt + dipMs
      const distance = y + dipY - amount.y
      const flyMs = FLY.base + FLY.perRoot * Math.sqrt(distance)
      const landAt = dipAt + flyMs
      const goneAt = landAt + SINK_MS
      const dipping: TrackKey[] = dip
        ? [[dipAt, y + dipY, TRACK_EASE.sine]]
        : []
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
          ...dipping,
          [landAt, amount.y, EASE_RUSH],
          [goneAt, amount.y - 4, TRACK_EASE.quadOut],
        ],
        angle: move.angle,
        ...buildFlightSize(move, {
          size,
          dipAt,
          squash: dip && [1.12, 0.84],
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
${dip ? `- 起飛前用 ${dip.ms} 往下沉 ${dip.y}` : "- 不下沉，直接往上衝"}
- 飛 ${FLY.base} ＋ ${FLY.perRoot} × √距離，越衝越快，不減速；距離從${dip ? "沉到底" : "起飛"}的位置算到落點
- 途中不翻面，一直是正面`,
})

/** 蓄力直衝：先往下沉再衝 */
export const FLIGHT_DASH = defineDash({ ms: 130, y: 18 })

/** 直衝：不下沉，在最高點停一下就衝 */
export const FLIGHT_RUSH = defineDash()
