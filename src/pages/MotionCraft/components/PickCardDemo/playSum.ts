import { TRACK_EASE, type TrackKey, type TrackPlayer } from "../../tracks"
import { PICK_BONUS_ROLL, PICK_ROLL_STEPS, type PickResult } from "./constants"
import { playPickRoll } from "./playRoll"

/** 贏 & 輸 */
type Outcome = Exclude<PickResult, "failed">

/** 算式：原本的獎金浮上來、加碼蓋上來，各從結果出現後多久開始、多久（ms） */
const SUM = { baseLag: 110, baseMs: 120, boostLag: 200, boostMs: 80 }
/** 算式讓位：多久後開始、多久（ms）、往上多少（px）、縮到多小 */
const YIELD = { lag: 450, ms: 90, y: -27, scale: 0.6 }
/** 總額拍下：多久後開始、多久碰到（ms）、從多大拍下來 */
const TOTAL = { lag: 485, ms: 85, scale: 1.5 }
/** 上面的獎金換成總額：多久後開始、多久（ms） */
const SWAP = { lag: 600, ms: 180 }
/** 輸了，獎金浮上來：多久後開始、多久（ms）、從多低（px） */
const KEEP = { lag: 120, ms: 180, y: 10 }
/** 輸了，加碼暗到剩幾成：多久後開始、多久（ms） */
const BOOST_OFF = { lag: 60, ms: 200, opacity: 0.35 }
/** 上面那格脹一下：贏了是加碼、輸了是獎金 */
const NUDGE = {
  win: { lag: 180, scale: 1.18 },
  lose: { lag: 110, scale: 1.12 },
}
/** 上面的獎金停在最後一格是總額，它的前一格是原本的獎金 */
const TOTAL_ROW = PICK_BONUS_ROLL.length - 1

/** 結果出現後多久，CONFIRM 可以再按（ms） */
export const PICK_SUM_LAG_MS: Record<Outcome, number> = { win: 560, lose: 380 }
/** CONFIRM 可以按之後多久，金額站穩（ms） */
export const PICK_SUM_SETTLE_MS = 400

const { out, inOut, quadIn } = TRACK_EASE

/** 金額怎麼出現，給開發看的規則 */
export const PICK_SUM_RULE = `- 贏了：牌的下緣先浮出原本的獎金，加碼接著蓋在它右邊；總額一次拍下來，出現就是最後的數，不從頭跑。算式往上讓位、縮成小字，一直留著
- 贏了：加碼蓋上來時，上面加碼那格脹到 ${NUDGE.win.scale} 倍，看得出是它來的；總額拍下之後，上面的獎金才安靜地往上換成總額
- 輸了：原本的獎金從下面 ${KEEP.y}px 浮上來，不拍、不發光；上面的獎金脹到 ${NUDGE.lose.scale} 倍，加碼那格暗到剩 ${BOOST_OFF.opacity * 100}%，不然像是已經加上去了
- 字是斜體、特粗，深紅描邊約字高的 17%，描邊與漸層分兩層字疊起來。寬 390 時總額 40px、輸了的獎金 30px、算式 24px
- 金額長的時候才不會衝出畫面：超過 8 個字，總額字級改成 40 與 278 ÷（字數 × 0.62）取小的，輸了的獎金同理、最大 30；拍下的起始倍率取 ${TOTAL.scale} 與 350 ÷（字數 × 字級 × 0.62）小的`

/** 金額各自怎麼動，at 是結果出現的時刻 */
export const getPickSumTracks = (at: number) => {
  const baseAt = at + SUM.baseLag
  const boostAt = at + SUM.boostLag
  const boostOn = boostAt + SUM.boostMs
  const yieldAt = at + YIELD.lag
  const totalAt = at + TOTAL.lag
  const hitAt = totalAt + TOTAL.ms
  const keepAt = at + KEEP.lag
  const offAt = at + BOOST_OFF.lag
  return {
    shade: {
      opacity: [
        [at + 60, 0],
        [at + 260, 1, out],
      ],
      scale: [
        [at + 60, 0.6],
        [at + 260, 1, out],
      ],
    },
    base: {
      opacity: [
        [baseAt, 0],
        [baseAt + SUM.baseMs, 1, out],
      ],
      y: [
        [baseAt, 8],
        [baseAt + SUM.baseMs, 0, out],
      ],
    },
    boost: {
      opacity: [
        [boostAt, 0],
        [boostOn, 1, quadIn],
      ],
      scale: [
        [boostAt, 1.35],
        [boostOn, 0.94, quadIn],
        [boostOn + 80, 1, out],
      ],
    },
    // 被總額頂上去，過頭一點再回來
    line: {
      y: [
        [yieldAt, 0],
        [yieldAt + YIELD.ms, YIELD.y - 2, inOut],
        [hitAt + 5, YIELD.y - 4, inOut],
        [hitAt + 150, YIELD.y, out],
      ],
      scale: [
        [yieldAt, 1],
        [yieldAt + YIELD.ms, YIELD.scale - 0.04, inOut],
        [hitAt + 5, YIELD.scale - 0.04],
        [hitAt + 150, YIELD.scale, out],
      ],
    },
    total: {
      opacity: [
        [totalAt, 0],
        [totalAt + 30, 1],
      ],
      scale: [
        [totalAt, TOTAL.scale * 1.06],
        [totalAt + 30, TOTAL.scale],
        [hitAt, 0.93, quadIn],
        [hitAt + 100, 1.06, out],
        [hitAt + 250, 1, inOut],
      ],
    },
    shine: {
      opacity: [
        [hitAt - 30, 0],
        [hitAt + 30, 0.9, out],
        [hitAt + 390, 0, inOut],
      ],
      scale: [
        [hitAt - 30, 0.5],
        [hitAt + 30, 1, out],
        [hitAt + 390, 1.25, inOut],
      ],
    },
    keep: {
      opacity: [
        [keepAt, 0],
        [keepAt + KEEP.ms, 1, out],
      ],
      y: [
        [keepAt, KEEP.y],
        [keepAt + KEEP.ms, 0, out],
      ],
    },
    boostOff: [
      [offAt, 1],
      [offAt + BOOST_OFF.ms, BOOST_OFF.opacity, out],
    ],
    swapAt: at + SWAP.lag,
    swapMs: SWAP.ms,
  } satisfies Record<string, Record<string, TrackKey[]> | TrackKey[] | number>
}

/** 上面那格脹一下 */
export const getPickNudgeKeys = (at: number, result: Outcome): TrackKey[] => {
  const { lag, scale } = NUDGE[result]
  const from = at + lag
  return [
    [from, 1],
    [from + 90, scale, out],
    [from + 300, 1, inOut],
  ]
}

/** 贏了：算式寫好 → 總額拍下，把算式頂上去 → 上面的獎金換成總額 */
const playWinSum = (play: TrackPlayer, at: number, unit: number) => {
  const { shade, base, boost, line, total, shine, swapAt, swapMs } =
    getPickSumTracks(at)
  const grow = (value: Record<"opacity" | "scale", number>): Keyframe => ({
    opacity: value.opacity,
    transform: `scale(${value.scale})`,
  })
  play(".pickTable-sumShade", shade, grow)
  play(".pickTable-sumShine", shine, grow)
  play(".pickTable-sumBase", base, ({ opacity, y }) => ({
    opacity,
    transform: `translateY(${y * unit}px)`,
  }))
  play(".pickTable-sumBoost", boost, grow)
  play(".pickTable-sum", line, ({ y, scale }) => ({
    opacity: 1,
    transform: `translateY(${y * unit}px) scale(${scale})`,
  }))
  play(".pickTable-total", total, grow)
  playPickRoll(
    play,
    ".pickTable-value--bonus",
    [
      [0, PICK_ROLL_STEPS],
      [swapAt, TOTAL_ROW - 1, TRACK_EASE.step],
      [swapAt + swapMs, TOTAL_ROW, inOut],
    ],
    PICK_BONUS_ROLL.length,
  )
  play(
    ".pickTable-value--boost",
    { scale: getPickNudgeKeys(at, "win") },
    ({ scale }) => ({ transform: `scale(${scale})` }),
  )
}

/** 輸了：獎金原地浮上來 & 加碼那格變暗 */
const playLoseSum = (play: TrackPlayer, at: number, unit: number) => {
  const { keep, boostOff } = getPickSumTracks(at)
  play(".pickTable-keep", keep, ({ opacity, y }) => ({
    opacity,
    transform: `translateY(${y * unit}px)`,
  }))
  play(".pickTable-value--boost", { opacity: boostOff }, (value) => value)
  play(
    ".pickTable-value--bonus",
    { scale: getPickNudgeKeys(at, "lose") },
    ({ scale }) => ({ transform: `scale(${scale})` }),
  )
}

/** 結算金額：贏了先寫算式再拍下總額，輸了原地浮上來 */
export const playPickSum = (
  play: TrackPlayer,
  at: number,
  unit: number,
  result: Outcome,
) => (result === "win" ? playWinSum : playLoseSum)(play, at, unit)

/** 減少動態：金額原地淡入，直接是最後的樣子 */
export const playPickCalm = (
  play: TrackPlayer,
  at: number,
  unit: number,
  result: Outcome,
) => {
  const opacity: TrackKey[] = [
    [at, 0],
    [at + 150, 1],
  ]
  if (result === "lose") {
    play(".pickTable-keep", { opacity }, (value) => value)
    play(
      ".pickTable-value--boost",
      { opacity: getPickSumTracks(at).boostOff },
      (value) => value,
    )
    return
  }
  play(".pickTable-sumShade, .pickTable-total", { opacity }, (value) => value)
  play(".pickTable-sum", { opacity }, (value) => ({
    opacity: value.opacity,
    transform: `translateY(${YIELD.y * unit}px) scale(${YIELD.scale})`,
  }))
  playPickRoll(
    play,
    ".pickTable-value--bonus",
    [
      [0, PICK_ROLL_STEPS],
      [at, TOTAL_ROW, TRACK_EASE.step],
    ],
    PICK_BONUS_ROLL.length,
  )
}
