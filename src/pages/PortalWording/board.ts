import {
  getPortalCellKey,
  isPortalHold,
  PORTAL_NONE,
  PORTAL_SHOTS,
  PORTAL_WORD_PAGES,
} from "./constants"
import { PORTAL_WORDING_FILES } from "./contentFiles"
import type { PortalCell, PortalPair } from "./shotTypes"
import type {
  PortalBoard,
  PortalBoardLine,
  PortalBoardWord,
  PortalWord,
  PortalWordBlock,
  PortalWordPage,
  PortalWordSource,
} from "./types"
import { PORTAL_WORDS_SHELL } from "./wordsAccount"

/** 備註裡的「等回覆第幾題」，大圖下方已經列出那一題 */
const ASK_NOTE = /等回覆\[\[[^\]]*\]\]。?/g
/** 說明裡標著這個的，除了換字還要改版面或程式 */
const MORE_NOTE = "**不只換字**"

/** 選單改名、麵包屑，再接每一頁 */
const PAGES = [PORTAL_WORDS_SHELL, ...PORTAL_WORD_PAGES]
/** 整理好的每一條麵包屑 */
const CRUMB_WORDS = PORTAL_WORDS_SHELL.blocks
  .flatMap(({ words }) => words)
  .filter(({ look }) => look === "crumb")

/** 改字清單的每一列：現在、改版後，以及去哪裡改 */
const FILE_WORDS = PORTAL_WORDING_FILES.flatMap((section) =>
  section.items.flatMap((item) =>
    item.blocks.flatMap((block) => {
      if (block.type !== "table") return []
      const sheetAt = block.head.indexOf("試算表編號")
      const noteAt = block.head.indexOf("備註")

      return block.rows.map(({ cells }) => ({
        now: cells[0] ?? "",
        after: cells[1] ?? "",
        source: {
          no: item.no,
          row: cells[0] ?? "",
          way: [section.title, cells[sheetAt]].filter(Boolean).join(" "),
          locals: cells.slice(2, 5),
          note: (cells[noteAt] ?? "").replace(ASK_NOTE, "").trim(),
        } satisfies PortalWordSource,
      }))
    }),
  ),
)

/** 一個字在改字清單的哪幾列：同一節有好幾筆就都列，不同節的用 fileNo 指定 */
const findPortalSources = ({ now, after, fileNo }: PortalPair) => {
  const sources = FILE_WORDS.filter(
    (word) => word.now === (now || PORTAL_NONE) && word.after === after,
  ).map(({ source }) => source)
  const no = fileNo ?? sources[0]?.no

  return sources.filter((source) => source.no === no)
}

/** 一個字 → 大圖上點得開的字 */
const toBoardWord = (
  id: string,
  { note = "", ...pair }: PortalWord,
  row?: string,
): PortalBoardWord => {
  const { now, after } = pair
  const sources = findPortalSources(pair)

  return {
    id,
    row,
    now,
    after,
    isMore: false,
    isHold: isPortalHold({ now, after, note }),
    locals: sources[0]?.locals ?? [],
    sources,
    note,
  }
}

/** 一條麵包屑 → 點得開的字：一層一層查譯文，查不到的是這次沒改的那一層 */
const toCrumbWord = (
  id: string,
  { now, after, note = "" }: PortalWord,
  row?: string,
): PortalBoardWord => {
  /** 每一層的名稱，與它在改字清單的哪一列 */
  const levels = after.split(" > ").map((name) => ({
    // 「[tab name]」是跟著頁籤換的，不是固定的字
    rest: name.startsWith("[") ? name : "（不變）",
    source: FILE_WORDS.find((word) => word.after === name)?.source,
  }))

  return {
    id,
    row,
    now,
    after,
    isMore: false,
    isHold: false,
    locals: [0, 1, 2].map((i) =>
      levels.map(({ source, rest }) => source?.locals[i] ?? rest).join(" > "),
    ),
    sources: levels.flatMap(({ source }) => source ?? []),
    note,
  }
}

/** 圖上的一格 → 拆出來的每一個字，沒變的那一個只留字 */
const toCellLines = (
  words: PortalWord[],
  cell: Exclude<PortalCell, string>,
): PortalBoardLine[] => {
  const word: PortalWord | undefined =
    typeof cell === "number" ? words[cell - 1] : cell
  if (!word) return []

  const key = getPortalCellKey(cell)
  // 括號裡是規格表用來區分同名的補充，不是畫面上的字
  const now = word.now.replace(/（.*）$/, "")
  const row = typeof cell === "number" ? word.now || PORTAL_NONE : undefined
  const afters = word.after.split("\n")
  // 多一行、拆成兩個、拿掉的，圖上看得出來，不用另外標
  const isMore =
    !!now &&
    !!word.after &&
    afters.length === 1 &&
    !!word.note?.includes(MORE_NOTE)

  return afters.map((after, i) => {
    const id = `${key}.${i}`
    if (word.look === "crumb")
      return toCrumbWord(id, { ...word, now, after }, row)
    if (after === now) return after
    // 改字清單沒有這一對 → 不是拆開的，是多出來的一行
    const isExtra = i > 0 && !findPortalSources({ now, after }).length
    const line = { ...word, now: isExtra ? "" : now, after }
    return { ...toBoardWord(id, line, row), isMore }
  })
}

/** 這是一對字 */
const isPortalPair = (node: object): node is PortalPair =>
  "now" in node && "after" in node

/** 示意圖裡每一格要改的字，照出現的順序 */
const collectCells = (node: unknown): Exclude<PortalCell, string>[] => {
  if (typeof node === "number") return [node]
  if (typeof node !== "object" || node === null) return []
  if (isPortalPair(node)) return [node]
  return Object.values(node).flatMap(collectCells)
}

/** 這一節頁面最上面的麵包屑，沒有就是這一塊不在頁面裡 */
const getCrumb = (
  page: PortalWordPage,
  block: PortalWordBlock,
): PortalWord | undefined => {
  const after = block.crumb ?? page.crumb
  if (!after) return undefined
  const now = `Location > ${block.crumbNow ?? page.crumbNow}`

  return {
    now,
    after,
    note: CRUMB_WORDS.find(
      (word) => word.now === now && word.after.split("\n").includes(after),
    )?.note,
  }
}

/** 一節的大圖：圖上的字與手機版的另一批字，都從這一節的資料與改字清單算 */
const toPortalBoard = (
  page: PortalWordPage,
  block: PortalWordBlock,
  at: number,
): PortalBoard => {
  const { words, phoneWords = [], lead } = block
  const { strips = [], shots } = PORTAL_SHOTS[block.no] ?? { shots: [] }

  const lines = new Map<string, PortalBoardLine[]>()
  // 同一章前面放過的麵包屑就不用再放
  const crumb = getCrumb(page, block)
  const hasCrumb =
    crumb &&
    !page.blocks
      .slice(0, at)
      .some((prev) => getCrumb(page, prev)?.after === crumb.after)
  if (hasCrumb)
    lines.set(getPortalCellKey(crumb), [toCrumbWord("crumb", crumb)])
  collectCells([strips, shots]).forEach((cell) =>
    lines.set(getPortalCellKey(cell), toCellLines(words, cell)),
  )

  return {
    lead,
    strips: [
      ...(hasCrumb ? [{ place: "麵包屑", cells: [crumb] }] : []),
      ...strips,
    ],
    shots,
    lines,
    words: [...lines.values()]
      .flat()
      .filter((line): line is PortalBoardWord => typeof line !== "string"),
    phoneWords: phoneWords.map((word, i) => toBoardWord(`phone.${i}`, word)),
  }
}

/** 每一節的大圖，key 是小節編號 */
export const PORTAL_BOARDS: Record<string, PortalBoard> = Object.fromEntries(
  PAGES.flatMap((page) =>
    page.blocks.map((block, i) => [block.no, toPortalBoard(page, block, i)]),
  ),
)
