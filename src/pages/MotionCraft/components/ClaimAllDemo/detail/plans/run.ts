import {
  defineTrackEase,
  moveTrack,
  readTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import { getClaimAllAmountWidth } from "../../constants"
import { countClaimAll } from "../../plans/common"
import { slideBelt } from "./belt"
import { CLAIM_ALL_EASE } from "./shared"
import { map, range, sortBy } from "lodash"

const { out, inOut, quadOut } = TRACK_EASE

/** 一拍：在哪一刻、金額加到多少 */
export type RunBeat = { ms: number; value: number }

/** 數字多久換一次（ms） */
const TICK_MS = 1000 / 30
/** 離一拍這麼近的就不換（ms），那一拍自己會換 */
const TICK_CLEAR_MS = 12
/** 幾拍以上，最後一拍才用滿整段間隔慢慢逼近 */
const LONG_COUNT = 4
/** 多一位數時：₱ 提早多久開始讓位、滑多久（ms） */
const GROW = { leadMs: 45, slideMs: 110 }
/** 慢的那幾拍各脹多大、多久最大、多久收完（ms） */
const PUNCH = { scale: 1.12, upMs: 45, ms: 185 }
/** 兩拍隔不到 gapMs（ms）就不再一拍一脹，從那一拍起一路放大到 scale */
const SWELL = { gapMs: 120, scale: 1.1 }
/** 最後一拍脹多大、最寬到哪（px）、多久最大、多久收完（ms） */
const LAND = { scale: 1.36, width: 366, upMs: 50, ms: 360 }

/** 最後一拍收回來時稍微過頭 */
const SOFT_EASE = defineTrackEase(0.3, 1.25, 0.5, 1)

/** 給開發看的規則：金額怎麼往上加 */
export const RUN_RULE = `- 金額跟著等級標籤一起走：標籤走了幾成，這一關的錢就加了幾成，走到正中間剛好是那一關的總額；每 ${Math.round(TICK_MS)} 換一次數字，只取整數
- ${LONG_COUNT} 關以上，最後一關用滿整段間隔，先快後慢逼近總額（${quadOut.text}）
- 多一位數時不要瞬間位移：₱ 提早 ${GROW.leadMs} 開始讓位，用 ${GROW.slideMs} 滑開、整組重新置中（${CLAIM_ALL_EASE.quick.text}）；新的數字在該換的那一刻直接出現，不要淡入，淡入會有一瞬間像錢變少
- 每加完一關脹到 ${PUNCH.scale}：${PUNCH.upMs} 脹到最大，${PUNCH.ms} 收完
- 下一關隔不到 ${SWELL.gapMs} 時不要一關一脹，會像在抖；從那一關起一路放大到 ${SWELL.scale}
- 最後一關停住的那一刻，${LAND.upMs} 脹到 ${LAND.scale}，${LAND.ms} 收回；整組最寬 ${LAND.width}px`

/** 金額在某一刻是多少 */
const readAmount = (beats: RunBeat[]) => {
  const slide = readTrack(slideBelt(map(beats, "ms")))
  const lastIndex = beats.length - 1
  const near = beats.length >= LONG_COUNT
  return (ms: number) => {
    const from = beats[lastIndex - 1]
    const to = beats[lastIndex]
    if (near && ms > from.ms) {
      const done = quadOut((ms - from.ms) / (to.ms - from.ms))
      return Math.floor(from.value + (to.value - from.value) * done)
    }
    const place = slide(ms)
    const index = Math.min(Math.floor(place), lastIndex - 1)
    const { value } = beats[index]
    return Math.floor(
      value + (beats[index + 1].value - value) * (place - index),
    )
  }
}

/** 每一次換數字的時刻與金額：每一拍 & 中間每隔一小段 */
const listCounts = (beats: RunBeat[]) => {
  if (beats.length < 2) return beats
  const read = readAmount(beats)
  const ticks = range(beats[0].ms, beats[beats.length - 1].ms, TICK_MS)
    .filter((ms) =>
      beats.every((beat) => Math.abs(beat.ms - ms) > TICK_CLEAR_MS),
    )
    .map((ms) => ({ ms, value: read(ms) }))
  return sortBy([...beats, ...ticks], "ms")
}

/** 瞬間換位置改成提早一點滑過去，還沒滑完又要換就從半路接著滑 */
const glideTrack = ([first, ...rest]: TrackKey[]) =>
  rest.reduce<TrackKey[]>(
    (keys, [ms, value]) =>
      moveTrack(
        keys,
        Math.max(ms - GROW.leadMs, first[0]),
        GROW.slideMs,
        value,
        CLAIM_ALL_EASE.quick,
      ),
    [first],
  )

/** 金額多大：慢的每一拍脹一下 → 快的一路放大 → 最後一拍重重落下 */
const buildScale = (beats: RunBeat[]) => {
  const lastIndex = beats.length - 1
  const getGap = (index: number) => beats[index + 1].ms - beats[index].ms
  /** 從第幾拍開始接得很快，沒有就是 -1 */
  const swellFrom = beats
    .slice(0, -1)
    .findIndex((_, index) => getGap(index) < SWELL.gapMs)
  const top = Math.min(
    LAND.scale,
    LAND.width / getClaimAllAmountWidth(beats[lastIndex].value),
  )
  return beats.flatMap(({ ms }, index): TrackKey[] => {
    if (index === lastIndex)
      return [
        [ms, swellFrom < 0 ? 1 : SWELL.scale],
        [ms + LAND.upMs, top, out],
        [ms + LAND.ms, 1, SOFT_EASE],
      ]
    if (swellFrom >= 0 && index > swellFrom) return []
    if (index === swellFrom) return [[ms, 1]]
    return [
      [ms, 1],
      [ms + PUNCH.upMs, PUNCH.scale, out],
      [ms + Math.min(PUNCH.ms, getGap(index)), 1, inOut],
    ]
  })
}

/** 金額跟著標籤連續往上加：整組的位置與大小 & 每一個字 */
export const runAmount = (beats: RunBeat[]) => {
  const { shift, chars } = countClaimAll(listCounts(beats))
  return {
    x: glideTrack(shift),
    scale: buildScale(beats),
    chars: chars.map(({ x, ...char }) =>
      x ? { ...char, x: glideTrack(x) } : char,
    ),
  }
}
