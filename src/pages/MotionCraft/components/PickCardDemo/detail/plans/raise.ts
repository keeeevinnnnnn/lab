import { swayTrack, TRACK_EASE, type TrackKey } from "../../../../tracks"
import { createMinePick } from "../../plans/common"
import { PICK_EASE } from "./shared"

const { out, inOut } = TRACK_EASE

/** 拿起來：多高、歪幾度、什麼時候到頂（ms） */
const GRAB = { at: 30, lift: 1.1, tilt: -4, topAt: 280 }
/** 拿在手上等：上下、歪、側過去各多少，半輪各多久（ms），三個錯開才不死板 */
const HOLD = {
  lift: { reach: 0.14, halfMs: 750 },
  tilt: { reach: 1.4, halfMs: 1050 },
  angle: { reach: 7, halfMs: 950 },
}

/** 牌拿在手上怎麼等，給開發看的規則 */
export const RAISE_RULE = `- 自己那張拿起來等：離桌 ${GRAB.lift}、歪 ${-GRAB.tilt} 度；上下 ${HOLD.lift.reach} 半輪 ${HOLD.lift.halfMs}、歪 ${HOLD.tilt.reach} 度半輪 ${HOLD.tilt.halfMs}、側 ${HOLD.angle.reach} 度半輪 ${HOLD.angle.halfMs}，三個錯開`

/** 把牌拿起來，一直拿到某一刻 */
export const raisePick = (until: number) =>
  createMinePick({
    lift: swayTrack(
      [
        [GRAB.at, 0],
        [GRAB.topAt, GRAB.lift, PICK_EASE.rise],
      ],
      { ...HOLD.lift, middle: GRAB.lift, until },
    ),
    tilt: swayTrack(
      [
        [GRAB.at, 0],
        [GRAB.topAt, GRAB.tilt, PICK_EASE.rise],
      ],
      { ...HOLD.tilt, middle: GRAB.tilt, until },
    ),
    angle: swayTrack([[GRAB.topAt, 0]], { ...HOLD.angle, middle: 0, until }),
  })

/** 拍到桌上，整個窗上下震一下（px） */
export const getPickShakeKeys = (at: number): TrackKey[] => [
  [at, 0],
  [at + 35, 4, out],
  [at + 100, -2, inOut],
  [at + 165, 0.8, inOut],
  [at + 220, 0, inOut],
]
