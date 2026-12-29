import type { CompareHowTo, CompareMark } from "./types"
import { minBy, sumBy } from "lodash"

/** 操作說明，每一個對照頁都一樣 */
export const COMPARE_HOW_TO: CompareHowTo[] = [
  {
    keys: [
      {
        value: "click",
        label: "滑鼠",
        icon: "M4.4 2.6v9.6l2.5-2.2 1.6 3.6 1.7-.8-1.6-3.5h3.3z",
      },
    ],
    text: "點一格看整個畫面",
  },
  { keys: [{ value: " ", label: "空白鍵" }], text: "播放" },
  {
    keys: [
      {
        value: "ArrowLeft",
        label: "左鍵",
        icon: "M12.5 8h-9M7 4.2 3.2 8M3.2 8 7 11.8",
      },
      {
        value: "ArrowRight",
        label: "右鍵",
        icon: "M3.5 8h9M9 4.2 12.8 8M12.8 8 9 11.8",
      },
    ],
    text: "逐格",
  },
]

/** 網址上停在哪一刻的參數名 */
export const COMPARE_TIME_PARAM = "at"

/** 網址上寫的時刻 → 毫秒；沒寫或亂寫是 undefined */
export const parseCompareTime = (value: string | null) =>
  value && Number.isFinite(Number(value)) ? Number(value) : undefined

/** 進頁後過多久才自動播（ms），先讓人看清楚版面 */
export const COMPARE_OPEN_MS = 500
/** 播完後停多久，再退回最看得出差別的那一刻（ms） */
export const COMPARE_HOLD_MS = 600

/** 系統要求減少動態 */
export const isStillPreferred = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** 等一段時間（ms） */
export const waitCompare = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })

/** 說明的句子只在標點後換行：空格換成不能斷行的空格 */
export const keepComparePhrase = (text: string) =>
  text.replaceAll(" ", "\u00a0")

/** 播放控制的兩組畫面：大手機、每一種做法的小格；大手機也是畫面外框上的名字 */
export const COMPARE_PHONE = "phone"
export const COMPARE_GRID = "grid"

/** 小格一律排成兩列，一列幾個看有幾種做法 */
export const getCompareCols = (count: number) =>
  Math.max(Math.ceil(count / 2), 3)

/** 播放速度 */
export const COMPARE_RATE_OPTIONS = [
  { value: "1", label: "1 倍" },
  { value: "0.25", label: "0.25 倍" },
  { value: "0.1", label: "0.1 倍" },
]

/** 左右鍵一次走多久（ms） */
export const COMPARE_STEP_MS = 1000 / 60
/** 加 Shift 一次走多久（ms） */
export const COMPARE_STEP_FAR_MS = 100

/** 拖到離重要時刻多近就停在那一刻（px） */
export const COMPARE_SNAP_PX = 6

/** 還沒量到拖桿多寬時先用的寬度（px） */
export const COMPARE_TRACK_WIDTH = 720

/** 時間列上一個時刻的字有多寬（px）：數字一個約 7.5、中文字一個 12、離線與中間的空隙共 18 */
const getMarkWidth = ({ ms, label }: CompareMark) =>
  String(ms).length * 7.5 + label.length * 12 + 18
/** 時間列兩端的字最多可以超出拖桿多少（px），再過去就碰到左邊的數字與右邊的速度 */
const MARK_OVERFLOW = { left: 26, right: 30 }
/** 字寫在那裡有多不好：換到線的另一邊、重要的寫到下面、比較不重要的寫到下面、放不下只留線 */
const MARK_COST = { flip: 1, below: 4, minorBelow: 2, short: 100 }

/** 時間列上的一個時刻，字寫在哪裡已經排好 */
type PlacedMark = CompareMark & {
  /** 寫在拖桿下面那一排 */
  isBelow: boolean
  /** 上下左右都放不下：只留線，滑過才看到字 */
  isShort: boolean
  /** 寫在這裡有多不好，越小越好 */
  cost: number
}

/**
 * 時間列上的字寫在哪裡：拖桿上面或下面、線的左邊或右邊。
 * 每一種排法都試過，挑最好的：
 * - 字不壓到同一排別的字與線，也不超出兩端
 * - 盡量寫在上面、照原本那一邊；放不下先把比較不重要的移到下面
 */
export const placeCompareMarks = (
  marks: CompareMark[],
  totalMs: number,
  trackWidth: number,
) => {
  /** 線與字從哪裡佔到哪裡（px） */
  const getRange = (mark: CompareMark) => {
    const x = (mark.ms / totalMs) * trackWidth
    const width = getMarkWidth(mark)
    return mark.side === "left" ? [x - width, x] : [x, x + width]
  }
  /** 字沒有超出兩端 */
  const isInside = (mark: CompareMark) => {
    const [from, to] = getRange(mark)
    return from >= -MARK_OVERFLOW.left && to <= trackWidth + MARK_OVERFLOW.right
  }
  /** 寫在同一排，而且互相壓到 */
  const isClashing = (one: PlacedMark, other: PlacedMark) => {
    if (one.isShort || other.isShort || one.isBelow !== other.isBelow)
      return false
    const [from, to] = getRange(one)
    const [start, end] = getRange(other)
    return start < to && end > from
  }
  /** 一個時刻可以寫在哪幾個地方 */
  const getSpots = (mark: CompareMark) => {
    const below = mark.isMinor ? MARK_COST.minorBelow : MARK_COST.below
    const sides: CompareMark["side"][] = ["left", "right"]
    return [false, true].flatMap((isBelow) =>
      sides.map((side): PlacedMark => ({
        ...mark,
        side,
        isBelow,
        isShort: false,
        cost: (isBelow ? below : 0) + (side === mark.side ? 0 : MARK_COST.flip),
      })),
    )
  }
  /** 照順序一個接一個排，回傳接下去最好的排法 */
  const place = (placed: PlacedMark[]): PlacedMark[] => {
    if (placed.length === marks.length) return placed
    const mark = marks[placed.length]
    const free = getSpots(mark).filter(
      (spot) =>
        isInside(spot) && !placed.some((item) => isClashing(item, spot)),
    )
    const short = { ...mark, isBelow: false, isShort: true }
    const spots = free.length ? free : [{ ...short, cost: MARK_COST.short }]
    const results = spots.map((spot) => place([...placed, spot]))
    return minBy(results, (result) => sumBy(result, "cost")) ?? placed
  }
  return place([])
}

/** 畫面裡每一張背景圖都載好 */
export const loadCompareImages = (scene: HTMLElement) => {
  const urls = Array.from(scene.querySelectorAll("*")).flatMap((element) =>
    [undefined, "::before", "::after"].flatMap((pseudo) =>
      Array.from(
        getComputedStyle(element, pseudo).backgroundImage.matchAll(
          /url\("(.+?)"\)/g,
        ),
        ([, url]) => url,
      ),
    ),
  )
  return Promise.all(
    [...new Set(urls)].map(
      (url) =>
        new Promise<void>((resolve) => {
          const image = new Image()
          image.onload = () => resolve()
          image.onerror = () => resolve()
          image.src = url
        }),
    ),
  )
}

/** 某一個畫面的根元素：外框裡的第一個元素 */
export const findCompareScene = (root: HTMLElement, name: string) => {
  const scene = root.querySelector(`[data-scene="${name}"]`)?.firstElementChild
  return scene instanceof HTMLElement ? scene : null
}
