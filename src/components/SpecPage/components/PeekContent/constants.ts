import { getSpecVersion, isSpecIndexCell, toSpecPlain } from "../../constants"
import type { SpecItem, SpecQuote } from "../../types"

/** 整節的內容高過這裡就先露一段：一般的、有大圖的 */
export const PEEK_CUT_OVER = { text: 440, board: 620 }

/** 一欄最窄與最寬各佔幾份 */
const PEEK_COL_MIN = 1
const PEEK_COL_MAX = 3.2
/** 有連結的欄至少這麼寬：連結不折行 */
const PEEK_COL_LINK = 164

/** 欄名一樣的幾列放在一起 */
export const getPeekGroups = (quotes: SpecQuote[]) => {
  const groups = new Map<string, SpecQuote[]>()
  quotes.forEach((quote) => {
    const key = quote.head.join("｜")
    groups.set(key, [...(groups.get(key) ?? []), quote])
  })
  return [...groups.values()]
}

/** 要列出哪幾欄：整欄都空的不列；只有一列時序號寫在欄頭了，也不列 */
export const getPeekColumns = (quotes: SpecQuote[]) => {
  const [first] = quotes
  if (!first) return []
  return first.head
    .map((_, at) => at)
    .filter((at) => {
      const isNo = quotes.length === 1 && isSpecIndexCell(first.cells[at] ?? "")
      return !(at === 0 && isNo) && quotes.some(({ cells }) => cells[at])
    })
}

/** 每一欄多寬：字多的寬一點，照最長的那一格算 */
export const getPeekColWidths = (quotes: SpecQuote[], columns: number[]) =>
  columns
    .map((at) => {
      const count = Math.max(
        ...quotes.map(({ cells }) => toSpecPlain(cells[at] ?? "").length),
      )
      const share = Math.pow(count / 12, 0.55)
      const size = Math.min(PEEK_COL_MAX, Math.max(PEEK_COL_MIN, share))
      const hasLink = quotes.some(({ cells }) => cells[at]?.includes("[["))
      return `minmax(${hasLink ? PEEK_COL_LINK : 0}px, ${size.toFixed(2)}fr)`
    })
    .join(" ")

/** 一格的字是現在的、改版後的，還是一般的；新字還沒決定的不當成改版後 */
export const getPeekTone = ({ versions, isPending }: SpecQuote, at: number) => {
  const version = getSpecVersion(versions, at)
  if (version === "now") return "now"
  if (version !== "after" || isPending) return undefined
  // 那一格夾著別的字：只有標粗的算新字，其餘跟現在的一樣淡
  return versions?.isMixed ? "now" : "after"
}

/** 還沒全部打開時，鈕上的字：說明還有多少 */
export const getPeekMoreText = ({ isBoard, blocks }: SpecItem) => {
  if (isBoard) return "看整張圖"
  const count = blocks.reduce(
    (sum, block) => sum + (block.type === "table" ? block.rows.length : 0),
    0,
  )
  return count > 1 ? `全部打開，${count} 列` : "全部打開"
}
