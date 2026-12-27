import type { CompareHowTo, CompareMark } from "./types"
import { sortBy } from "lodash"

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
/** 自動播完後停多久，再退回最看得出差別的那一刻（ms） */
export const COMPARE_HOLD_MS = 600

/** 等一段時間（ms） */
export const waitCompare = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })

/** 說明的句子只在標點後換行：空格換成不能斷行的空格 */
export const keepComparePhrase = (text: string) =>
  text.replaceAll(" ", "\u00a0")

/** 播放控制的兩組畫面：大手機、八格小的；大手機也是畫面外框上的名字 */
export const COMPARE_PHONE = "phone"
export const COMPARE_GRID = "grid"

/** 小格一列排幾個 */
export const COMPARE_COLS = 4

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

/**
 * 時間列上的字寫在線的哪一邊：
 * 原本那一邊會壓到別的線、別的字或超出兩端 → 換邊；兩邊都不行 → 只留線。
 * 比較不重要的最後才排，位置先給其他時刻
 */
export const placeCompareMarks = (
  marks: CompareMark[],
  totalMs: number,
  trackWidth: number,
) => {
  /** 線在拖桿上的位置（px） */
  const getX = (mark: CompareMark) => (mark.ms / totalMs) * trackWidth
  /** 字寫在某一邊時，從哪裡佔到哪裡（px） */
  const getRange = (mark: CompareMark, side: CompareMark["side"]) => {
    const x = getX(mark)
    const width = getMarkWidth(mark)
    return side === "left" ? [x - width, x] : [x, x + width]
  }
  /** 已經排好的時刻，字寫在哪一邊 */
  const placed = new Map<CompareMark, CompareMark["side"]>()

  sortBy(marks, (mark) => Boolean(mark.isMinor)).forEach((mark) => {
    const sides: CompareMark["side"][] =
      mark.side === "left" ? ["left", "right"] : ["right", "left"]
    const freeSide = sides.find((side) => {
      const [from, to] = getRange(mark, side)
      const isOut =
        from < -MARK_OVERFLOW.left || to > trackWidth + MARK_OVERFLOW.right
      const isOnLine = marks.some(
        (item) => getX(item) > from && getX(item) < to,
      )
      const isOnText = [...placed].some(([item, itemSide]) => {
        const [start, end] = getRange(item, itemSide)
        return start < to && end > from
      })
      return !isOut && !isOnLine && !isOnText
    })
    if (freeSide) placed.set(mark, freeSide)
  })

  return marks.map((mark) => ({
    ...mark,
    side: placed.get(mark) ?? mark.side,
    /** 只留線 */
    isShort: !placed.has(mark),
  }))
}

/** 畫面裡每一張背景圖都載好 */
export const loadCompareImages = (scene: HTMLElement) => {
  const urls = Array.from(scene.querySelectorAll("*")).flatMap((element) =>
    Array.from(
      getComputedStyle(element).backgroundImage.matchAll(/url\("(.+?)"\)/g),
      ([, url]) => url,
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
