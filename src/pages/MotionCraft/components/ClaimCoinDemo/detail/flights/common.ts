import { TRACK_EASE, type TrackKey } from "../../../../tracks"
import type { FlightHit } from "../../landing"
import type { ClaimFlight } from "../plans"
import type { ClaimMove } from "../tracks"

/** 一個位置，從領取鈕的中心算起（px） */
type Spot = { x: number; y: number }
/** 金幣要飛去哪裡 */
export type FlightAim = {
  /** 看板的金額 */
  amount: Spot
  /** 金額的左緣 */
  amountLeft: number
  /** 金額左邊那堆金幣 */
  pile: Spot
}

/** 一種飛法，Aim 是它用得到的落點 */
export type FlightWayPlan<Aim = FlightAim> = {
  /** 要飛去哪裡 → 接在按鈕變成金幣後面的飛行 */
  build: (aim: Aim) => (move: ClaimMove) => ClaimFlight
  /** 碰到看板的那一下，沒給就只有金額會放大 */
  hit?: FlightHit
  /** 怎麼排，給開發看 */
  rule: string
}

/** 碰到之後多久完全消失（ms） */
export const SINK_MS = 90
/** 起飛的那一下拉長多久（ms） */
const STRETCH_MS = 70

/** 起飛前那一刻的樣子 */
export const readLaunch = ({ endAt, y, angle, scaleX }: ClaimMove) => ({
  leaveAt: endAt,
  y: y[y.length - 1][1],
  angle: angle[angle.length - 1][1],
  size: scaleX[scaleX.length - 1][1],
})

/** 同一個重力往上拋再落下：升 up、落 down 各要多久（ms），weight 越大越慢 */
export const getTossMs = (up: number, down: number, weight: number) => ({
  upMs: weight * Math.sqrt(up),
  downMs: weight * Math.sqrt(down),
})

type FlightSizeOptions = {
  /** 起飛前的大小 */
  size: number
  /** 衝出去的時刻，有下沉的是沉到底那一刻（ms） */
  dipAt: number
  /** 沉到底時寬、高各乘多少，不下沉就不給 */
  squash?: [wide: number, tall: number]
  /** 衝出去時寬、高各乘多少 */
  stretch: [wide: number, tall: number]
  /** 開始變小的時刻（ms） */
  shrinkAt: number
  /** 碰到的時刻（ms） */
  landAt: number
  /** 碰到時多大 */
  landSize: number
}

/** 金幣的寬與高：有下沉的先壓扁 → 衝出去拉長 → 回正 → 變小 → 碰到後縮進去 */
export const buildFlightSize = (
  { scaleX, scaleY }: ClaimMove,
  options: FlightSizeOptions,
): Pick<ClaimFlight, "scaleX" | "scaleY"> => {
  const { size, dipAt, squash, stretch, shrinkAt, landAt, landSize } = options
  const squashed = (side: 0 | 1): TrackKey[] =>
    squash ? [[dipAt, size * squash[side], TRACK_EASE.sine]] : []
  const build = (keys: TrackKey[], side: 0 | 1): TrackKey[] => [
    ...keys,
    ...squashed(side),
    [dipAt + STRETCH_MS, size * stretch[side], TRACK_EASE.quadOut],
    [shrinkAt, size, TRACK_EASE.inOut],
    [landAt, landSize, TRACK_EASE.quadOut],
    [landAt + SINK_MS, landSize * 0.35, TRACK_EASE.quadIn],
  ]
  return { scaleX: build(scaleX, 0), scaleY: build(scaleY, 1) }
}

/** 碰到之前都看得清楚，碰到後才消失 */
export const buildFlightOpacity = (landAt: number): TrackKey[] => [
  [0, 1],
  [landAt + SINK_MS * 0.35, 1],
  [landAt + SINK_MS, 0],
]
