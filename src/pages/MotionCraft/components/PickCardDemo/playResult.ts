import {
  defineTrackEase,
  TRACK_EASE,
  type TrackKey,
  type TrackPlayer,
} from "../../tracks"
import {
  PICK_AMOUNT_ROLLS,
  PICK_BONUS_ROLL,
  PICK_ROLL_STEPS,
  type PickResult,
} from "./constants"
import type { PickFinish } from "./plans/types"
import {
  getPickRollKeys,
  getPickUnit,
  PICK_ROLL_MS,
  playPickRoll,
} from "./playRoll"
import { playPickCalm, playPickSum } from "./playSum"

/** 星火：往哪個角度（度）、飛多遠（px）、多大、晚多久（ms） */
const SPARKS: [angle: number, distance: number, size: number, lag: number][] = [
  [-165, 62, 1, 0],
  [-135, 74, 0.7, 50],
  [-105, 58, 0.9, 20],
  [-80, 70, 0.65, 60],
  [-55, 60, 0.8, 30],
  [-25, 72, 0.6, 70],
  [-8, 64, 1, 0],
  [20, 54, 0.6, 50],
  [45, 50, 0.7, 80],
  [150, 52, 0.65, 80],
  [175, 58, 0.9, 40],
  [205, 66, 0.75, 60],
]
/** 冰屑：掉多遠（px）、多大、晚多久（ms） */
const FROSTS: [distance: number, size: number, lag: number][] = [
  [26, 0.85, 50],
  [30, 0.7, 0],
  [26, 1, 100],
  [22, 0.6, 150],
]

const { out, inOut, backOut, quadIn } = TRACK_EASE
/** 字往下蓋：越來越快 */
const STAMP_EASE = defineTrackEase(0.6, 0, 0.9, 0.4)

/** 贏了：金額落定後，圈往外擴 & 星火噴出去 */
const playSparks = (play: TrackPlayer, at: number, unit: number) => {
  play(
    ".pickTable-ring",
    {
      opacity: [
        [at, 0],
        [at + 82, 0.9, out],
        [at + 550, 0, out],
      ],
      scale: [
        [at, 0.4],
        [at + 550, 1.6, out],
      ],
    },
    ({ opacity, scale }) => ({ opacity, transform: `scale(${scale})` }),
  )
  SPARKS.forEach(([angle, distance, size, lag], index) => {
    const from = at + lag
    const radian = (angle * Math.PI) / 180
    play(
      `.pickTable-spark--${index}`,
      {
        opacity: [
          [from, 0],
          [from + 60, 1, out],
          [from + 360, 1],
          [from + 600, 0, out],
        ],
        far: [
          [from, 0],
          [from + 600, 1, out],
        ],
        scale: [
          [from, 0],
          [from + 210, size, out],
          [from + 600, size * 0.3, out],
        ],
      },
      ({ opacity, far, scale }) => ({
        opacity,
        transform: `translate(${Math.cos(radian) * distance * far * unit}px, ${Math.sin(radian) * distance * far * unit}px) rotate(${180 * far}deg) scale(${scale})`,
      }),
    )
  })
}

/** 輸了：金額落定後，冰屑往下掉 */
const playFrosts = (play: TrackPlayer, at: number, unit: number) =>
  FROSTS.forEach(([distance, size, lag], index) => {
    const from = at + lag
    play(
      `.pickTable-frost--${index}`,
      {
        opacity: [
          [from, 0],
          [from + 180, 0.85, quadIn],
          [from + 900, 0, quadIn],
        ],
        y: [
          [from, 0],
          [from + 900, distance * unit, quadIn],
        ],
        scale: [
          [from, 0],
          [from + 270, size, quadIn],
          [from + 900, size * 0.5, quadIn],
        ],
      },
      ({ opacity, y, scale }) => ({
        opacity,
        transform: `translateY(${y}px) scale(${scale})`,
      }),
    )
  })

/** 結果的字慢慢彈出來，贏的多脹一下 */
const getSoftTextScale = (at: number, isWin: boolean): TrackKey[] =>
  isWin
    ? [
        [at, 0.6],
        [at + 385, 1, backOut],
        [at + 560, 1.06, inOut],
        [at + 700, 1, inOut],
      ]
    : [
        [at, 0.6],
        [at + 400, 1, backOut],
      ]

/** 上面的獎金換成總額的那一刻脹一下 */
const getBonusScale = (at: number): TrackKey[] => [
  [at, 1],
  [at + 90, 1.16, out],
  [at + 280, 1, inOut],
]

/** 結果的金額怎麼進來：邊跑邊淡入，贏的彈出來，輸的往上浮（px） */
const getAmountTracks = (
  at: number,
  isWin: boolean,
): Record<"amountOpacity" | "amountScale" | "amountY", TrackKey[]> => ({
  amountOpacity: [
    [at, 0],
    [at + 300, 1, out],
  ],
  amountScale: isWin
    ? [
        [at, 0.6],
        [at + 350, 1, backOut],
      ]
    : [[0, 1]],
  amountY: isWin
    ? [[0, 0]]
    : [
        [at, 10],
        [at + 300, 0, out],
      ],
})

/** 結果出現時，底圖、字、金額各自怎麼進來；上面的獎金沒換就不動 */
export const getPickResultTracks = (
  at: number,
  result: Exclude<PickResult, "failed">,
  finish: PickFinish,
) => {
  const isWin = result === "win"
  const still: TrackKey[] = [[0, 1]]
  if (finish === "calm") {
    const fade: TrackKey[] = [
      [at, 0],
      [at + 150, 1],
    ]
    return {
      ...getAmountTracks(at, isWin),
      base: fade,
      textOpacity: fade,
      textScale: still,
      textY: [[0, 0]] satisfies TrackKey[],
      amountAt: at,
      bonusScale: still,
    }
  }
  if (finish !== "soft")
    return {
      ...getAmountTracks(at + 160, isWin),
      base: [
        [at, 0],
        [at + 120, 1],
      ] satisfies TrackKey[],
      textOpacity: [
        [at, 0],
        [at + 60, 1],
      ] satisfies TrackKey[],
      // 贏的字由大往下蓋，輸的字往下掉
      textScale: (isWin
        ? [
            [at, 1.5],
            [at + 130, 0.95, STAMP_EASE],
            [at + 250, 1, out],
          ]
        : still) satisfies TrackKey[],
      textY: (isWin
        ? [[0, 0]]
        : [
            [at, -16],
            [at + 240, 0, out],
          ]) satisfies TrackKey[],
      amountAt: at + 160,
      bonusScale:
        isWin && finish === "stamp"
          ? getBonusScale(at + 160 + PICK_ROLL_MS)
          : still,
    }
  return {
    ...getAmountTracks(at + 300, isWin),
    base: [
      [at, 0],
      [at + 500, 1, out],
    ] satisfies TrackKey[],
    textOpacity: [
      [at + 150, 0],
      [at + 400, 1, inOut],
    ] satisfies TrackKey[],
    textScale: getSoftTextScale(at + 150, isWin),
    textY: [[0, 0]] satisfies TrackKey[],
    amountAt: at + 300,
    bonusScale: still,
  }
}

/** 出現結果：換底圖 → 結果的字 → 金額（從 0 跑起來，或先寫算式再拍下總額）→ 落定後收尾 */
export const playPickResult = (
  play: TrackPlayer,
  stage: HTMLElement,
  { resultAt, finish }: { resultAt: number; finish: PickFinish },
  result: Exclude<PickResult, "failed">,
) => {
  const unit = getPickUnit(stage)
  const isWin = result === "win"
  const {
    base,
    textOpacity,
    textScale,
    textY,
    amountAt,
    amountOpacity,
    amountScale,
    amountY,
    bonusScale,
  } = getPickResultTracks(resultAt, result, finish)
  const doneAt = amountAt + PICK_ROLL_MS
  /** 上面的獎金：跟下面一起跑，或等下面跑完才一次換成總額 */
  const bonusRoll: TrackKey[] =
    finish === "soft"
      ? getPickRollKeys(amountAt, PICK_ROLL_STEPS + 1)
      : [
          [0, PICK_ROLL_STEPS],
          [doneAt, PICK_BONUS_ROLL.length - 1, TRACK_EASE.step],
        ]

  play(`.pickTable-base--${result}`, { opacity: base }, (value) => value)
  play(
    `.pickTable-text--${result}`,
    { opacity: textOpacity, scale: textScale, y: textY },
    ({ opacity, scale, y }) => ({
      opacity,
      transform: `translateY(${y * unit}px) scale(${scale})`,
    }),
  )
  if (finish === "calm") return playPickCalm(play, resultAt, unit, result)
  if (finish === "sum") return playPickSum(play, resultAt, unit, result)
  if (finish === "text") return
  play(
    `.pickTable-amount--${result}`,
    { opacity: amountOpacity, scale: amountScale, y: amountY },
    ({ opacity, scale, y }) => ({
      opacity,
      transform: `translateY(${y * unit}px) scale(${scale})`,
    }),
  )
  playPickRoll(
    play,
    `.pickTable-amount--${result}`,
    getPickRollKeys(amountAt, 0),
    PICK_AMOUNT_ROLLS[result].length,
  )
  play(
    `.pickTable-amount--${result} .pickTable-glow`,
    {
      opacity: [
        [doneAt, 0],
        [doneAt + 280, 1, out],
        [doneAt + 700, 0, out],
      ],
    },
    (value) => value,
  )
  if (!isWin) return playFrosts(play, doneAt, unit)
  playSparks(play, doneAt, unit)
  playPickRoll(
    play,
    ".pickTable-value--bonus",
    bonusRoll,
    PICK_BONUS_ROLL.length,
  )
  play(".pickTable-value--bonus", { scale: bonusScale }, ({ scale }) => ({
    transform: `scale(${scale})`,
  }))
}
