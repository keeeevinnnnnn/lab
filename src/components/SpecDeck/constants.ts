import type { SpecDeckWord, SpecDeckZone } from "./types"

/** 整頁照這個視窗大小設計，其他視窗等比放大縮小 */
const DESIGN = { width: 1440, height: 860 }
/** 最小縮到幾倍、最大放到幾倍 */
const ZOOM_RANGE = { min: 0.8, max: 2.7 }

/** 整頁要放大幾倍：寬高取放得下的那一邊 */
export const getSpecDeckZoom = () => {
  const fit = Math.min(
    window.innerWidth / DESIGN.width,
    window.innerHeight / DESIGN.height,
  )
  return Math.min(ZOOM_RANGE.max, Math.max(ZOOM_RANGE.min, fit))
}

/** 藏起來的那一塊點不到、也選不到；React 18 要這樣寫才會出現在元素上 */
export const SPEC_DECK_INERT = { inert: "" }

/** 大標題一行有多寬（px）、字級的上下限 */
const TITLE = { width: 1030, max: 54, min: 30 }
/** 一行短到碰不到右上角那幾顆鈕時，字級放大到多少（px） */
const TITLE_SHORT = { width: 690, size: 65 }
/** 沒有標點時，超過幾個字寬就分兩行 */
const TITLE_LINE_MAX = 19
/** 不能放在一行開頭的標點 */
const NOT_LINE_START = /^[，。、：；」）\s]/
/** 斷詞用，分行才不會把一個詞切開 */
const WORD_SEGMENTER = new Intl.Segmenter("zh-Hant", { granularity: "word" })

/** 一段字有幾個中文字寬，英文與數字算半個多一點 */
const getTextWidth = (text: string) =>
  [...text].reduce(
    (sum, char) => sum + (char.charCodeAt(0) < 256 ? 0.56 : 1),
    0,
  )

/** 大標題分成兩行：斷在第一個逗號或冒號後面；沒有又太長，斷在最靠近中間的兩個詞之間 */
export const getSpecDeckTitleLines = (text: string) => {
  const mark = text.search(/[，：,:]/) + 1
  if (mark > 0 && mark < text.length)
    return [text.slice(0, mark), text.slice(mark).trim()]

  const width = getTextWidth(text)
  if (width < TITLE_LINE_MAX) return [text]
  /** 斷在這裡的話，離正中間差多少 */
  const getOffset = (at: number) =>
    Math.abs(getTextWidth(text.slice(0, at)) - width / 2)
  const [at] = [...WORD_SEGMENTER.segment(text)]
    .map(({ index }) => index)
    .filter((index) => index > 0 && !NOT_LINE_START.test(text.slice(index)))
    .sort((a, b) => getOffset(a) - getOffset(b))
  return at ? [text.slice(0, at), text.slice(at)] : [text]
}

/** 大標題放得下的字級，短的放大、長的縮小 */
export const getSpecDeckTitleSize = (lines: string[]) => {
  const longest = Math.max(...lines.map(getTextWidth))
  if (longest * TITLE_SHORT.size <= TITLE_SHORT.width) return TITLE_SHORT.size
  const size = Math.floor(TITLE.width / longest)
  return Math.max(TITLE.min, Math.min(TITLE.max, size))
}

/** 找字比對用：不分大小寫，Lose 與 Loss 當同一個字 */
export const toSpecDeckKey = (text: string) =>
  text.trim().toLowerCase().replace(/loss/g, "lose")

/** 一組字的新舊叫法 */
export const getSpecDeckNames = ({ after, nows }: SpecDeckWord) => [
  after,
  ...nows,
]

/** 大畫面裡面多大（px）：手機並排時四周留多少、之間隔多遠、最多放大幾倍 */
export const SPEC_DECK_ROOM = {
  width: 910,
  height: 496,
  pad: 24,
  gap: 38,
  maxZoom: 1.29,
}
/** 縮圖放進大畫面時整張多寬（px），比這個窄的幾張並排 */
export const SPEC_DECK_SHEET_WIDTH = 1080
/** 大畫面裡最多並排幾支手機 */
export const SPEC_DECK_PHONE_MAX = 3
/** 後台示意畫面沒有標設計寬度時當多寬（px） */
export const SPEC_DECK_WIDE_DEFAULT = 720
/** 後台示意畫面矮於大畫面的幾成，就浮在中間不鋪滿 */
export const SPEC_DECK_SHORT_RATIO = 0.8

/** 清單上停多久才換大畫面（ms）：往右走多半是要去大畫面，等久一點，路上掃到的不算 */
export const SPEC_DECK_STAY_MS = { normal: 50, toCover: 240 }
/** 判斷滑鼠往哪走：停超過多久（ms）方向重新算起；手會抖，前幾次的方向留幾成一起算 */
export const SPEC_DECK_AIM = { pauseMs: 90, keepRatio: 0.6 }
/** 找字時最多列幾章 */
export const SPEC_DECK_FIND_MAX = 8

/** 一開始先畫幾張縮圖，過多久開始補其餘的、每張隔多久（ms） */
export const SPEC_DECK_READY = { first: 1, wait: 1500, step: 90 }

/** 全部章節的面板：一欄最少放幾章、最多排幾欄 */
const MENU = { rows: 6, columns: 5 }

/** 全部章節的面板一欄放幾章：欄數超過就把每一欄拉長 */
export const getSpecDeckMenuRows = (zones: SpecDeckZone[]) => {
  const counts = zones.map(({ chapters }) => chapters.length)
  const most = Math.max(...counts)
  let { rows } = MENU
  while (
    rows < most &&
    counts.reduce((sum, count) => sum + Math.ceil(count / rows), 0) >
      MENU.columns
  )
    rows += 1
  return rows
}

/** 清單超過幾章，字小一級 */
export const SPEC_DECK_DENSE_FROM = 20
/** 章名超過幾個字就放不下，滑鼠停著看完整的 */
export const SPEC_DECK_ROW_MAX = 14

/** 小節卡多寬（px）、縮圖最少縮到幾倍；窄的縮圖放大到填滿整張卡 */
export const SPEC_DECK_TILE = { width: 176, minScale: 0.19 }

/** 開頁的動畫播多久（ms），播完回首頁不再重播 */
export const SPEC_DECK_ENTER_MS = 1800

/** 換過去之後多久才框出找到的字（ms），等過場播完 */
export const SPEC_DECK_SPOT_WAIT = 480
/** 框出來的字離畫面上下緣至少多遠（px），不被頂列與底部的小節卡蓋住 */
export const SPEC_DECK_SPOT_EDGE = { top: 124, bottom: 190 }
