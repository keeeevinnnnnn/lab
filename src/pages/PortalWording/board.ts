import {
  getPortalCrumb,
  getPortalCrumbLocals,
  PORTAL_GONE,
  PORTAL_NONE,
  PORTAL_PHONE_PLACE,
  PORTAL_SHOTS,
  PORTAL_WORD_PAGES,
} from "./constants"
import { PORTAL_WORDING_FILES } from "./contentFiles"
import { collectPortalCells, getPortalCellKey, isPortalCase } from "./shotCells"
import type {
  PortalCaseCell,
  PortalCell,
  PortalPair,
  PortalShotPlan,
} from "./shotTypes"
import type {
  PortalBoard,
  PortalBoardGroup,
  PortalBoardLine,
  PortalBoardRow,
  PortalBoardWord,
  PortalWord,
  PortalWordBlock,
  PortalWordCase,
  PortalWordPage,
  PortalWordSource,
} from "./types"
import { PORTAL_WORDS_SHELL } from "./wordsAccount"
import { getSpecRowKey } from "@/components/SpecPage/constants"

/** 這兩節的字在新分頁新增一筆，原本那一筆留著 */
const NEW_ROW_ITEMS = ["16.2", "16.3"]
/** 改字清單每一章的短說法 */
const SHORT_WAYS: Record<string, string> = {
  "15": "試算表新分頁",
  "16": "試算表",
  "17": "先動程式",
}
/** 圖上麵包屑的代號 */
const CRUMB_ID = "crumb"

/** 選單改名、麵包屑，再接每一頁 */
const PAGES = [PORTAL_WORDS_SHELL, ...PORTAL_WORD_PAGES]

/** 改字清單的每一列：現在、改版後，以及去哪裡改 */
const FILE_WORDS = PORTAL_WORDING_FILES.flatMap((section) =>
  section.items.flatMap((item) =>
    item.blocks.flatMap((block) => {
      if (block.type !== "table") return []
      const sheetAt = block.head.indexOf("試算表編號")
      /** 在新分頁新增一筆，不是改原本那一筆 */
      const isNew = NEW_ROW_ITEMS.includes(item.no)

      return block.rows.map(({ cells }) => {
        /** 現在的字，不含底下的小字 */
        const now = getSpecRowKey(cells[0] ?? "")
        /** 整個拿掉的，沒有新字也沒有譯文 */
        const isGone = cells[1] === PORTAL_GONE

        return {
          now,
          after: isGone ? "" : (cells[1] ?? ""),
          source: {
            no: item.no,
            row: now,
            way: isNew ? "在新分頁新增一筆，原本那一筆不動" : section.title,
            shortWay: isNew
              ? "新分頁新增，不動"
              : (SHORT_WAYS[section.no] ?? section.title),
            sheet: cells[sheetAt],
            locals: isGone ? [] : cells.slice(2, 5),
          } satisfies PortalWordSource,
        }
      })
    }),
  ),
)

/**
 * 一個字在改字清單的哪幾列：同一節有好幾筆就都列，不同節的用 fileNo 指定，只要一筆的用 sheet 指定。
 * 同一節有兩列舊字一樣時，跳過去是同一個地方，只留一個
 */
const findPortalSources = ({ now, after, fileNo, sheet }: PortalPair) => {
  const sources = FILE_WORDS.filter(
    (word) =>
      word.now === (now || PORTAL_NONE) &&
      word.after === after &&
      (!sheet || word.source.sheet === sheet),
  ).map(({ source }) => source)
  const no = fileNo ?? sources[0]?.no

  return sources.filter(
    (source, i) =>
      source.no === no &&
      sources.findIndex((it) => it.no === no && it.row === source.row) === i,
  )
}

/** 一種情況 → 補上譯文與去哪裡改，沒變的都沒有 */
const toBoardCase = (item: PortalWordCase) => {
  const sources = findPortalSources(item)
  return { ...item, sources, locals: sources[0]?.locals ?? [] }
}

/** 一個字 → 大圖上點得開的字，格子裡會變的字一起列出去哪裡改 */
const toBoardWord = (
  id: string,
  { more, wait, hold, phone = [], ...word }: PortalWord,
  row?: string,
): PortalBoardWord => {
  const { now, after } = word
  const sources = findPortalSources(word)

  return {
    id,
    row,
    now,
    after,
    locals: sources[0]?.locals ?? [],
    sources,
    cases: word.cases?.map(toBoardCase),
    phone: phone.map(({ place = PORTAL_PHONE_PLACE, ...pair }) => ({
      place,
      now: pair.now,
      sources: findPortalSources({ ...pair, after }),
    })),
    more,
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
    sources: after.split(" > ").flatMap((name) => {
      const words = FILE_WORDS.filter((word) => word.after === name)
      // 好幾筆都改成同一個字時，取舊字就在現在這條麵包屑裡的那一筆
      const word = words.find((it) => layers.includes(it.now)) ?? words[0]
      return word?.source ?? []
    }),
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
  phone: [],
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

  // 多出來的一行跟原本那個字的說明無關
  return word.below
    ? [...lines, toBoardWord(`${key}.below`, { now: "", after: word.below })]
    : lines
}

/** 這一節頁面最上面的麵包屑，沒有就是不在頁面裡，或同一章前面放過了 */
const getCrumb = (page: PortalWordPage, at: number): PortalWord | undefined => {
  const pair = getPortalCrumb(page, at)
  return pair && { ...pair, cases: page.blocks[at]?.crumbCases }
}

/** 一個字 → 全部列出來的每一列：名稱一列，手機版的另一筆一列，格子裡會變的一種一列 */
const toBoardRows = (
  word: PortalBoardWord,
  { strips = [], shots }: PortalShotPlan,
): PortalBoardRow[] => {
  const { id, now, after, locals, sources, cases = [], phone } = word
  // 先不要改的字，圖下方的短清單會寫
  if (word.isHold) return []

  const isCrumb = id === CRUMB_ID
  /** 這一塊有沒有畫到這個字 */
  const hasWord = (node: unknown) =>
    collectPortalCells(node).some((cell) =>
      id.startsWith(`${getPortalCellKey(cell)}.`),
    )
  /** 圖下方那幾行寫的位置，圖上也有的寫「還有」 */
  const places = strips
    .filter(({ cells }) => hasWord(cells))
    .map(({ place }) => place)
    .join("、")
  const place = places && hasWord(shots) ? `還有 ${places}` : places
  /** 跟這一列寫的不一樣的麵包屑 */
  const others = isCrumb ? cases.filter((item) => item.after !== after) : []

  return [
    ...(now === after
      ? []
      : [
          {
            key: id,
            now,
            after,
            locals,
            source: sources[0],
            hint:
              place ||
              others.map((item) => `${item.when}：${item.after}`).join("\n"),
          },
        ]),
    ...phone.map((item, i) => ({
      key: `${id} phone${i}`,
      now: item.now,
      after,
      locals,
      source: item.sources[0],
      hint: `${item.place}的同一欄`,
      isPhone: true,
    })),
    ...cases.flatMap((item) =>
      isCrumb || item.after === item.now
        ? []
        : [
            {
              key: `${id} ${item.when}`,
              now: item.now,
              after: item.after,
              locals: item.locals,
              source: item.sources[0],
              hint: item.when,
            },
          ],
    ),
  ]
}

/** 改的地方一樣的放一組，照改字清單的順序排 */
const toBoardGroups = (rows: PortalBoardRow[]): PortalBoardGroup[] => {
  const groups = new Map<string, PortalBoardGroup>()
  rows.forEach((row) => {
    const { source } = row
    const key = `${source?.no} ${source?.way}`
    const prev = groups.get(key)?.rows ?? []
    groups.set(key, { source, rows: [...prev, row] })
  })

  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([, group]) => group)
}

/** 一節的大圖：圖上的字從這一節的資料與改字清單算 */
const toPortalBoard = (
  page: PortalWordPage,
  block: PortalWordBlock,
  at: number,
): PortalBoard => {
  const { words, lead, waits = [], unseen = [], contents = [] } = block
  const { strips = [], shots } = PORTAL_SHOTS[block.no] ?? { shots: [] }

  const lines = new Map<string, PortalBoardLine[]>()
  const crumb = getCrumb(page, at)
  if (crumb) lines.set(getPortalCellKey(crumb), [toCrumbWord(CRUMB_ID, crumb)])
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

  return {
    lead,
    holds: words.filter(({ hold }) => hold),
    waits: [
      ...words.flatMap(({ now, after, wait }) =>
        wait ? { ...wait, word: after || now } : [],
      ),
      ...waits,
    ],
    unseen,
    contents,
    crumb,
    viewer: crumb?.cases?.find(({ after }) => after === crumb.after)?.when,
    isStacked: shots.some(({ kind }) => kind === "screen"),
    strips,
    shots,
    lines,
    words: boardWords,
    groups: toBoardGroups(
      boardWords.flatMap((word) => toBoardRows(word, { strips, shots })),
    ),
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
  PAGES.flatMap((page) =>
    page.blocks.map((block, i) => [block.no, toPortalBoard(page, block, i)]),
  ),
)
