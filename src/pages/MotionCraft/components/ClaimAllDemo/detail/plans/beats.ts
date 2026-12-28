import { STACK_WON_MS } from "./won"
import { range, sum } from "lodash"

/** 領到後最晚多久要播完（ms），關數再多也不超過 */
export const LEVEL_LIMIT_MS = 2500
/** 第二拍在領到後多久；之後每一拍隔多久（ms）：越來越快，最快 fast；最後兩拍前再多停一下 */
const LEVEL_GAP = {
  first: 350,
  fast: 60,
  slow: 130,
  fade: 1.5,
  beforeLast: 60,
  last: 200,
}
/** 關數少時放慢：最後一拍至少在領到後多久（ms）、最多放慢幾倍 */
const LEVEL_FEW = { lastMs: 1100, max: 1.7 }

/** 給開發看的規則：每一拍隔多久 */
export const LEVEL_BEAT_RULE = `- 第 2 關在 ${LEVEL_GAP.first}；第 n 關（n 從 3 起）跟前一關隔 ${LEVEL_GAP.fast} + ${LEVEL_GAP.slow} × e^(−(n − 2) ÷ ${LEVEL_GAP.fade})，倒數第二關多 ${LEVEL_GAP.beforeLast}、最後一關多 ${LEVEL_GAP.last}
- 關數少，最後一關不到 ${LEVEL_FEW.lastMs} 就加完：整段等比拉長到 ${LEVEL_FEW.lastMs}，最多拉長 ${LEVEL_FEW.max} 倍
- 關數多，播完超過 ${LEVEL_LIMIT_MS}：第 2 關之後的整段等比縮短
- 只有 1 關：一開始就是總額，不放標籤`

/** count 關各在領到後多久加上去（ms） */
export const getLevelBeats = (count: number) => {
  if (count < 2) return [0]
  const { first, fast, slow, fade, beforeLast, last } = LEVEL_GAP
  /** 第二拍之後，每一拍跟前一拍隔多久 */
  const gaps = range(1, count - 1).map((index) => {
    const left = count - 2 - index
    const extra = left ? (left === 1 ? beforeLast : 0) : last
    return fast + slow * Math.exp(-index / fade) + extra
  })
  const rest = sum(gaps)
  /** 關數少時放慢幾倍 */
  const stretch = Math.min(
    LEVEL_FEW.max,
    Math.max(1, LEVEL_FEW.lastMs / (first + rest)),
  )
  /** 第二拍之後最多還能用多久 */
  const room = LEVEL_LIMIT_MS - STACK_WON_MS - first
  const ratio = rest > room ? room / rest : stretch
  return gaps.reduce(
    (beats, gap) => [...beats, beats[beats.length - 1] + gap * ratio],
    [0, first * stretch],
  )
}
