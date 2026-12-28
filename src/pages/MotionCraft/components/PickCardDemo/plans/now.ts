import { cutTrack, swayTrack, TRACK_EASE, type TrackKey } from "../../../tracks"
import type { PickAsk } from "../constants"
import {
  createMinePick,
  createOtherPick,
  findPickSeenAt,
  getPickEndAt,
  PICK_CLOSE_MS,
  settleTrack,
} from "./common"
import type { PickPlan } from "./types"
import { range } from "lodash"

/** 等結果時搖一輪要多久（ms） */
const SHAKE_MS = 500
/** 搖一輪依序歪到幾度 */
const SHAKE_TILTS = [-2.5, 2.5, -1.5, 1.5, 0]
/** 搖的時候脹到多大 */
const SHAKE_SCALE = 1.05
/** 結果回來後，隔多久開始翻（ms） */
const FLIP_DELAY_MS = 33
/** 翻一張要多久（ms） */
const FLIP_MS = 600
/** 另一張比自己那張晚多久翻（ms） */
const OTHER_LAG_MS = 150
/** 兩張都翻完後，隔多久出現結果（ms） */
const RESULT_LAG_MS = 150
/** 搖動停下來要多久（ms） */
const SETTLE_MS = 200
/** CONFIRM 脹一次要多久（ms） */
const PULSE_HALF_MS = 800
/** 開始出現結果後多久，結果的字站穩、可以按 CONFIRM 關窗（ms） */
const CONFIRM_LAG_MS = 550

/** 現在這版：一直搖到結果回來 → 兩張前後腳翻開 */
export const buildNowPlan = (ask: PickAsk): PickPlan => {
  const { replyMs, result } = ask
  const isFailed = result === "failed"
  const flipAt = replyMs + FLIP_DELAY_MS
  const otherAt = flipAt + OTHER_LAG_MS
  const resultAt = isFailed ? replyMs : otherAt + FLIP_MS + RESULT_LAG_MS
  const endAt = getPickEndAt(resultAt, ask)
  // 沒領到：窗關掉了還在搖
  const shakeUntil = isFailed ? replyMs + PICK_CLOSE_MS : replyMs
  const rounds = range(Math.ceil(shakeUntil / SHAKE_MS))

  const tilt: TrackKey[] = [
    [0, 0],
    ...rounds.flatMap((round) =>
      SHAKE_TILTS.map((value, index): TrackKey => [
        round * SHAKE_MS + (SHAKE_MS / SHAKE_TILTS.length) * (index + 1),
        value,
        TRACK_EASE.inOut,
      ]),
    ),
  ]
  // 每一輪都從原本的大小重新脹一次
  const scale: TrackKey[] = [
    [0, 1],
    ...rounds.flatMap((round): TrackKey[] => [
      [(round + 1) * SHAKE_MS, SHAKE_SCALE, TRACK_EASE.inOut],
      [(round + 1) * SHAKE_MS + 0.01, 1, TRACK_EASE.step],
    ]),
  ]
  const flip = (at: number): TrackKey[] =>
    isFailed
      ? [[0, 0]]
      : [
          [0, 0],
          [at, 0],
          [at + FLIP_MS, 180, TRACK_EASE.inOut],
        ]

  const mine = createMinePick({
    tilt: settleTrack(cutTrack(tilt, shakeUntil), 0, SETTLE_MS),
    scale: settleTrack(cutTrack(scale, shakeUntil), 1, SETTLE_MS),
    angle: flip(flipAt),
  })
  const other = createOtherPick({ angle: flip(otherAt) })

  return {
    mine,
    other,
    isFrameStill: true,
    zoom: [[0, 1]],
    dark: [[0, 0]],
    shake: [[0, 0]],
    late: [[0, 0]],
    confirmScale: swayTrack([[0, 1]], {
      middle: 1.04,
      reach: 0.04,
      halfMs: PULSE_HALF_MS,
      until: endAt,
    }),
    confirmOff: [[0, 0]],
    finish: "soft",
    seenAt: findPickSeenAt({ mine, other }),
    resultAt,
    confirmAt: resultAt + CONFIRM_LAG_MS,
    toastAt: resultAt,
    endAt,
  }
}
