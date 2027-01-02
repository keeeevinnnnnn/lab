import {
  getPortalCrumb,
  getPortalCrumbLocals,
  getPortalLocals,
  getPortalMore,
  PORTAL_NONE,
  PORTAL_PAIRED_KINDS,
  PORTAL_SHOTS,
  PORTAL_WORD_PAGES,
} from "./constants"
import { findPortalLayerSource, findPortalSources } from "./fileWords"
import { collectPortalCells, getPortalCellKey, isPortalCase } from "./shotCells"
import type { PortalCaseCell, PortalCell, PortalShot } from "./shotTypes"
import type {
  PortalBoard,
  PortalBoardLine,
  PortalBoardWord,
  PortalWord,
  PortalWordBlock,
  PortalWordCase,
  PortalWordPage,
} from "./types"
import { PORTAL_WORDS_SHELL } from "./wordsAccount"

/** 圖上麵包屑的代號 */
export const PORTAL_CRUMB_ID = "crumb"

/** 有大圖的每一章：選單與麵包屑，再接每一頁 */
export const PORTAL_BOARD_PAGES = [PORTAL_WORDS_SHELL, ...PORTAL_WORD_PAGES]

/** 一種情況 → 補上譯文與去哪裡改；改字清單沒有列到、但有譯文的照樣帶出來 */
const toBoardCase = (item: PortalWordCase) => {
  const sources = findPortalSources(item)
  const locals = sources[0]?.locals ?? getPortalLocals(item.after, "")
  return { ...item, sources, locals: locals.filter(Boolean) }
}

/** 一個字 → 大圖上點得開的字，格子裡會變的字一起列出去哪裡改 */
const toBoardWord = (
  id: string,
  word: PortalWord,
  row?: string,
): PortalBoardWord => {
  const { now, after, wait, hold, phone = [] } = word
  const sources = findPortalSources(word)

  return {
    id,
    row,
    now,
    after,
    locals: sources[0]?.locals ?? [],
    sources,
    cases: word.cases?.map(toBoardCase),
    phoneSources: phone.flatMap((pair) =>
      findPortalSources({ ...pair, after }),
    ),
    more: getPortalMore(word),
    wait,
    isHold: !!hold,
  }
}

/** 一條麵包屑的譯文與去哪裡改：一層一層查，查不到的是這次沒改的那一層 */
const getCrumbSources = (now: string, after: string) => {
  /** 現在的每一層 */
  const layers = now.split(" > ")

  return {
    locals: getPortalCrumbLocals(after),
    sources: after
      .split(" > ")
      .flatMap((name) => findPortalLayerSource(name, layers) ?? []),
  }
}

/** 一條麵包屑 → 點得開的字 */
const toCrumbWord = (
  id: string,
  { now, after, cases }: PortalWord,
  row?: string,
): PortalBoardWord => ({
  id,
  row,
  now,
  after,
  ...getCrumbSources(now, after),
  cases: cases?.map((item) => ({
    ...item,
    ...getCrumbSources(item.now, item.after),
  })),
  phoneSources: [],
})

/** 格子裡的一種情況 → 點了開整欄的那張字卡 */
const toPartWord = (
  words: PortalWord[],
  { of, now }: PortalCaseCell,
): PortalBoardWord[] =>
  (words[of - 1]?.cases ?? [])
    .filter((item) => item.now === now)
    .map(({ when, after }) => ({
      ...toBoardWord(`${of}.0`, { now, after }, when),
      isPart: true,
    }))

/** 圖上的一格 → 拆出來的每一個字，沒變的那一個只留字 */
const toCellLines = (
  words: PortalWord[],
  cell: Exclude<PortalCell, string>,
): PortalBoardLine[] => {
  if (typeof cell === "object" && isPortalCase(cell))
    return toPartWord(words, cell)

  const word: PortalWord | undefined =
    typeof cell === "number" ? words[cell - 1] : cell
  if (!word) return []

  const key = getPortalCellKey(cell)
  // 括號裡是規格表用來區分同名的補充，不是畫面上的字
  const now = word.now.replace(/（.*）$/, "")
  const row = typeof cell === "number" ? word.now || PORTAL_NONE : undefined

  const lines = word.after.split("\n").map((after, i): PortalBoardLine => {
    const id = `${key}.${i}`
    if (word.look === "crumb")
      return toCrumbWord(id, { ...word, now, after }, row)
    // 名稱不變、格子裡的字會變的，照樣點得開
    if (after === now && !word.cases) return after

    return toBoardWord(id, { ...word, now, after }, row)
  })

  if (!word.below) return lines

  // 多出來的一行跟原本那個字的說明無關
  return [...lines, toBoardWord(`${key}.below`, { now: "", after: word.below })]
}

/** 這一節頁面最上面的麵包屑，沒有就是不在頁面裡，或同一章前面放過了 */
const getCrumb = (page: PortalWordPage, at: number): PortalWord | undefined => {
  const pair = getPortalCrumb(page, at)
  return pair && { ...pair, cases: page.blocks[at]?.crumbCases }
}

/** 講到這個新字的那一句「裝的是什麼」，粗體寫的是哪幾個字 */
const findContent = (contents: string[], after: string) =>
  contents.find((text) =>
    [...text.matchAll(/\*\*(.+?)\*\*/g)].some(
      ([, names = ""]) =>
        !!after && [names, ...names.split("、")].includes(after),
    ),
  )

/** 第一張彈窗或表單補上它的名字，這一節有另外寫才補 */
const toNamedShots = (shots: PortalShot[], name?: string) => {
  const first = shots.findIndex(({ kind }) =>
    PORTAL_PAIRED_KINDS.includes(kind),
  )
  return name
    ? shots.map((shot, i) => (i === first ? { ...shot, name } : shot))
    : shots
}

/** 一節的大圖：圖上的字從這一節的資料與改字清單算 */
const toPortalBoard = (
  page: PortalWordPage,
  block: PortalWordBlock,
  at: number,
): PortalBoard => {
  const { words, name, contents = [], wordContents = [] } = block
  const { strips = [], shots } = PORTAL_SHOTS[block.no] ?? { shots: [] }

  const lines = new Map<string, PortalBoardLine[]>()
  const crumb = getCrumb(page, at)
  /** 圖上畫的是誰登入看到的，每一種登入都一樣就沒有 */
  const viewer = crumb?.cases?.find(({ after }) => after === crumb.after)?.when
  if (crumb)
    lines.set(getPortalCellKey(crumb), [toCrumbWord(PORTAL_CRUMB_ID, crumb)])
  collectPortalCells([shots, strips]).forEach((cell) =>
    lines.set(getPortalCellKey(cell), toCellLines(words, cell)),
  )
  /** 圖上每一個點得開的字，格子裡的情況併在那一欄 */
  const boardWords = [...lines.values()]
    .flat()
    .filter(
      (line): line is PortalBoardWord =>
        typeof line !== "string" && !line.isPart,
    )
    .map((word) => ({
      ...word,
      content: findContent([...contents, ...wordContents], word.after),
    }))

  return {
    crumb,
    note: block.note ?? (viewer && `${viewer}看到的畫面`),
    isStacked: shots.some(({ kind }) => kind === "screen"),
    shots: toNamedShots(shots, name),
    lines,
    words: boardWords,
  }
}

/** 一格裡點得開的那個字，拆成幾個時取第 line 個，沒改的沒有 */
export const getPortalCellWord = (
  cell: PortalCell,
  lines: PortalBoard["lines"],
  line = 0,
) => {
  if (typeof cell === "string") return undefined
  const item = lines.get(getPortalCellKey(cell))?.[line]
  return typeof item === "string" ? undefined : item
}

/** 每一節的大圖，key 是小節編號 */
export const PORTAL_BOARDS: Record<string, PortalBoard> = Object.fromEntries(
  PORTAL_BOARD_PAGES.flatMap((page) =>
    page.blocks.map((block, i) => [block.no, toPortalBoard(page, block, i)]),
  ),
)
