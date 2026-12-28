/**
 * 整頁攤開的四種做法：
 * settle → 攤平回彈
 * popup → 立體書
 * hero → 主視覺推近
 * now → 原本那版
 **/
export type SceneWay = "settle" | "popup" | "hero" | "now"

/** 三次貝茲曲線的四個數字 */
export type Curve = readonly [number, number, number, number]

/** 離主要那一面最遠算幾面，再遠的跟它同時 */
export const FARTHEST = 2
/** 主要那一面攤平要多久（ms） */
const MAIN_MS = 400
/** 離主要那一面每遠一面，晚多久開始（ms） */
const LATER_MS = 40
/** 離主要那一面每遠一面，多攤多久（ms） */
const LONGER_MS = 60
/** 主要那一面的曲線 */
const MAIN_CURVE: Curve = [0.2, 0, 0.1, 1]
/** 其他面的曲線 */
const SIDE_CURVE: Curve = [0.35, 0, 0.35, 1]

/** 會回彈的面：攤過頭幾度，離主要那一面每遠一面再多幾度 */
const SETTLE_OVER = { base: 4, perStep: 3 }
/** 會回彈的面：從過頭回到平的要多久（ms） */
const SETTLE_BACK_MS = 260
/** 會回彈的面：從過頭回到平的曲線 */
export const SETTLE_BACK_CURVE: Curve = [0.37, 0, 0.63, 1]

/** 立體書：這一面開始攤之後多久，上面的東西開始立起來（ms） */
const RISE_LATER_MS = 150
/** 立體書：立起來要多久（ms） */
const RISE_MS = 460
/** 立體書：東西一開始往後躺幾度，立過頭幾度，走到幾成時過頭，兩段的曲線 */
export const RISE = {
  from: 62,
  over: -7,
  overAt: 0.62,
  easeUp: "cubic-bezier(0.3, 0.2, 0.35, 1)",
  easeBack: "cubic-bezier(0.37, 0, 0.63, 1)",
}

/** 主視覺推近：一開始放多大、從紙開始攤起走多久（ms）、曲線 */
export const HERO_ZOOM = {
  from: 1.24,
  lasts: 1100,
  ease: "cubic-bezier(0.5, 0, 0.2, 1)",
}

/** 離主要那一面這麼遠的一面，什麼時候攤 */
export type FoldBeat = {
  /** 紙開始攤之後多久才輪到它（ms） */
  at: number
  /** 從開始攤到停下來多久（ms） */
  lasts: number
  curve: Curve
  /** 攤過頭幾度，0 是攤平就停 */
  over: number
  /** 最後多久用來從過頭回到平的（ms） */
  back: number
}

/** 某一種做法，離主要那一面 steps 面的那一面怎麼攤 */
export const getFoldBeat = (way: SceneWay, steps: number): FoldBeat => {
  if (!steps)
    return { at: 0, lasts: MAIN_MS, curve: MAIN_CURVE, over: 0, back: 0 }
  const at = LATER_MS * steps
  const lasts = MAIN_MS + LONGER_MS * steps
  if (way !== "settle")
    return { at, lasts, curve: SIDE_CURVE, over: 0, back: 0 }
  return {
    at,
    lasts: lasts + SETTLE_BACK_MS,
    curve: SIDE_CURVE,
    over: SETTLE_OVER.base + SETTLE_OVER.perStep * (steps - 1),
    back: SETTLE_BACK_MS,
  }
}

/** 開始攤之後 time 毫秒，攤開幾成：0 是立著，1 是平的，超過 1 是攤過頭 */
export const readFold = (
  { lasts, curve, over, back }: FoldBeat,
  time: number,
) => {
  const goMs = lasts - back
  const extra = over / 90
  if (time < goMs)
    return readCurve(curve, Math.max(time, 0) / goMs) * (1 + extra)
  if (time >= lasts) return 1
  return 1 + extra * (1 - readCurve(SETTLE_BACK_CURVE, (time - goMs) / back))
}

/** 立體書：離主要那一面 steps 面的東西，紙開始攤之後多久立起來、立多久（ms） */
export const getRiseBeat = (steps: number) => ({
  at: getFoldBeat("popup", steps).at + RISE_LATER_MS,
  lasts: RISE_MS,
})

/** 三次貝茲曲線：給時間找進度 */
export const readCurve = ([x1, y1, x2, y2]: Curve, time: number) => {
  const point = (first: number, second: number, u: number) =>
    3 * (1 - u) ** 2 * u * first + 3 * (1 - u) * u ** 2 * second + u ** 3
  let low = 0
  let high = 1
  for (let step = 0; step < 24; step++) {
    const middle = (low + high) / 2
    if (point(x1, x2, middle) < time) low = middle
    else high = middle
  }
  return point(y1, y2, low)
}
