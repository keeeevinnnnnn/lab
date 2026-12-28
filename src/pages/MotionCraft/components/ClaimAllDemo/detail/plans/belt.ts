import { TRACK_EASE, type TrackKey } from "../../../../tracks"
import type { ClaimAllMotion } from "../../plans/types"
import { clamp } from "lodash"

const { step, inOut } = TRACK_EASE

/** 傳送帶：兩顆隔多遠（px）、正中間與兩旁多大、加過與還沒加的多淡、離正中間幾顆以外看不到、走一格多久（ms）；兩拍隔超過 roomyMs（ms）時，多出來的時間有幾成拿來走慢一點 */
export const BELT = {
  pitch: 50,
  center: 1.2,
  side: 0.86,
  past: 0.62,
  next: 0.34,
  reach: 2.4,
  ms: 130,
  roomyMs: 350,
  roomyRate: 0.6,
}

/** 給開發看的規則：等級標籤 */
export const BELT_RULE = `- 標籤全部疊在正中間，用位移排開，兩頭用遮罩淡掉
- 整排往左走一格，走到正中間的那一刻金額才加上去；接得很快的那幾關等速走，中間不要停
- 兩顆隔 ${BELT.pitch}px，正中間放大到 ${BELT.center} 倍、兩旁 ${BELT.side} 倍
- 走一格 ${BELT.ms}；兩關隔超過 ${BELT.roomyMs} 時走慢一點，多出來的時間 ${BELT.roomyRate * 10} 成加進去`

/** 每一拍的時刻 → 整排走到第幾顆，剛好在那一拍走到 */
export const slideBelt = (beats: number[]) =>
  beats.flatMap((ms, index): TrackKey[] => {
    if (!index) return [[ms, 0]]
    const gap = ms - beats[index - 1]
    const slower = Math.max(gap - BELT.roomyMs, 0) * BELT.roomyRate
    const walk = Math.min(BELT.ms + slower, gap * 0.98)
    // 接得很快的那幾關等速走，中間才不會一頓一頓
    return [
      [ms - walk, index - 1],
      [ms, index, gap > BELT.ms ? inOut : undefined],
    ]
  })

/** 整排走到第 slide 顆時，第 index 顆在哪、多大、多亮；越靠近正中間越大越亮 */
export const placeBelt = (index: number, slide: number) => {
  const away = index - slide
  const near = clamp(1 - Math.abs(away), 0, 1)
  const rest = away > 0 ? BELT.next : BELT.past
  return {
    x: away * BELT.pitch,
    scale: BELT.side + (BELT.center - BELT.side) * near,
    opacity: Math.abs(away) > BELT.reach ? 0 : rest + (1 - rest) * near,
  }
}

/** 三關以內的每一顆標籤怎麼動；leave 是整排怎麼退場 */
export const buildBelt = (
  beats: number[],
  leave: Record<"x" | "opacity", TrackKey[]>,
): ClaimAllMotion[] => {
  const slide = slideBelt(beats)
  return beats.map((_, index) => {
    /** 整排的每一刻 → 這一顆的某個值 */
    const read = (key: "x" | "scale" | "opacity") =>
      slide.map(([ms, value, ease]): TrackKey => [
        ms,
        placeBelt(index, value)[key],
        ease,
      ])
    const [[showAt, first], ...opacity] = read("opacity")
    /** 走到最後一顆時，這一顆在哪、多亮 */
    const end = placeBelt(index, beats.length - 1)
    return {
      x: [
        ...read("x"),
        ...leave.x.map(([ms, value, ease]): TrackKey => [
          ms,
          end.x + value,
          ease,
        ]),
      ],
      scale: read("scale"),
      opacity: [
        [0, 0],
        [showAt, first, step],
        ...opacity,
        ...leave.opacity.map(([ms, value, ease]): TrackKey => [
          ms,
          end.opacity * value,
          ease,
        ]),
      ],
    }
  })
}
