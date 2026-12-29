import {
  loopTrack,
  swayTrack,
  TRACK_EASE,
  type TrackKey,
  type TrackStep,
} from "../../../../tracks"
import { createMinePick } from "../../plans/common"
import { PICK_EASE } from "./shared"

const { out, inOut, sine, quadIn } = TRACK_EASE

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

/** 掂牌一輪：往後收 → 盪過去 → 回中間 → 掀開牌角 → 蓋回去 → 停一下 */
const WEIGH = {
  /** 每一段多久（ms） */
  backMs: 300,
  swingMs: 300,
  centerMs: 160,
  peekMs: 200,
  coverMs: 120,
  restMs: 120,
  /** 往後收、盪過去、停在中間時歪幾度 */
  tilt: { back: -8, swing: 4 },
  /** 往後收、盪過去、停在中間時多高 */
  lift: { back: 1.35, swing: 1.05, center: 1.15 },
  /** 盪過去時往中間移多少（px） */
  x: 4,
  /** 牌角掀開幾度 */
  peek: 35,
}
/** 前幾輪擺到底，之後擺幅剩幾成 */
const WEIGH_FADE = { rounds: 2, rate: 0.7 }
/** 掂牌一輪多久（ms） */
const WEIGH_MS =
  WEIGH.backMs +
  WEIGH.swingMs +
  WEIGH.centerMs +
  WEIGH.peekMs +
  WEIGH.coverMs +
  WEIGH.restMs

/** 掂牌怎麼掂，給開發看的規則 */
export const WEIGH_RULE = `- 自己那張拿起來掂：先離桌 ${GRAB.lift}、歪到 ${GRAB.tilt} 度，之後 ${WEIGH_MS} 一輪，一直重複到結果回來
- 一輪：${WEIGH.backMs} 往後收到 ${WEIGH.tilt.back} 度，${WEIGH.swingMs} 盪到 ${WEIGH.tilt.swing} 度，${WEIGH.centerMs} 回到 ${GRAB.tilt} 度，${WEIGH.peekMs} 掀開 ${WEIGH.peek} 度（還是牌背），${WEIGH.coverMs} 蓋回去，停 ${WEIGH.restMs}
- 第 ${WEIGH_FADE.rounds + 1} 輪起擺幅剩 ${WEIGH_FADE.rate * 10} 成
- 掀牌角跟翻面同一個方向：正掀到一半結果就回來，從那個角度接著翻過去，不要先蓋回去`

/** 一輪掂牌，rate 是擺幅剩幾成 */
const getWeighRound = (
  rate: number,
): Record<"lift" | "tilt" | "x" | "angle", TrackStep[]> => {
  /** 從中間往外擺 */
  const reach = (middle: number, value: number) =>
    middle + (value - middle) * rate
  const { backMs, swingMs, centerMs, peekMs, coverMs, restMs, lift } = WEIGH
  const stillMs = peekMs + coverMs + restMs
  return {
    lift: [
      [backMs, reach(lift.center, lift.back), sine],
      [swingMs, reach(lift.center, lift.swing), sine],
      [centerMs, lift.center, out],
      [stillMs, lift.center],
    ],
    tilt: [
      [backMs, reach(GRAB.tilt, WEIGH.tilt.back), sine],
      [swingMs, reach(GRAB.tilt, WEIGH.tilt.swing), sine],
      [centerMs, GRAB.tilt, out],
      [stillMs, GRAB.tilt],
    ],
    x: [
      [backMs, 0],
      [swingMs, WEIGH.x * rate, sine],
      [centerMs, 0, out],
      [stillMs, 0],
    ],
    angle: [
      [backMs + swingMs + centerMs, 0],
      [peekMs, WEIGH.peek * rate, out],
      [coverMs, 0, quadIn],
      [restMs, 0],
    ],
  }
}

/** 把牌拿起來掂，一直掂到某一刻 */
export const weighPick = (until: number) => {
  const full = getWeighRound(1)
  const faded = getWeighRound(WEIGH_FADE.rate)
  const fadeAt = GRAB.topAt + WEIGH_MS * WEIGH_FADE.rounds
  /** 拿起來 → 擺到底的那幾輪 → 擺幅變小的 */
  const weigh = (name: keyof typeof full, keys: TrackKey[]) =>
    until <= fadeAt
      ? loopTrack(keys, full[name], until)
      : loopTrack(loopTrack(keys, full[name], fadeAt), faded[name], until)
  const { at, topAt, lift, tilt } = GRAB
  return createMinePick({
    lift: weigh("lift", [
      [at, 0],
      [topAt, lift, PICK_EASE.rise],
    ]),
    tilt: weigh("tilt", [
      [at, 0],
      [topAt, tilt, PICK_EASE.rise],
    ]),
    x: weigh("x", [[topAt, 0]]),
    angle: weigh("angle", [[topAt, 0]]),
  })
}

/** 拍到桌上，整個窗上下震一下（px） */
export const getPickShakeKeys = (at: number): TrackKey[] => [
  [at, 0],
  [at + 35, 4, out],
  [at + 100, -2, inOut],
  [at + 165, 0.8, inOut],
  [at + 220, 0, inOut],
]
