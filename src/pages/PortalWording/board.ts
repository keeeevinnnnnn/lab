import {
  getPortalCellKey,
  getPortalCrumb,
  isPortalHold,
  PORTAL_NONE,
  PORTAL_SHOTS,
  PORTAL_WORD_PAGES,
} from "./constants"
import { PORTAL_WORDING_FILES } from "./contentFiles"
import type {
  PortalCaseCell,
  PortalCell,
  PortalPair,
  PortalStrip,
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

/** 備註裡的「等回覆第幾題」，大圖下方已經列出那一題 */
const ASK_NOTE = /等回覆\[\[[^\]]*\]\]。?/g
/** 說明裡標著這個的，除了換字還要改版面或程式 */
const MORE_NOTE = "**不只換字**"
/** 備註裡寫著這個的，新的字放在新增的一筆，原本那一筆留著 */
const NEW_NOTE = "用新的一筆"
/** 麵包屑還有哪裡會一起變，每一頁都一樣 */
const CRUMB_ALSO = "每一頁的第一層都改成 Home，佣金提現除外[[2.3]]"
/** 圖上麵包屑的代號 */
const CRUMB_ID = "crumb"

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

      return block.rows.map(({ cells }) => {
        const sheet = cells[sheetAt]
        const note = cells[noteAt] ?? ""
        /** 在試算表新增一筆，不是改原本那一筆 */
        const isNew = !!sheet && note.includes(NEW_NOTE)

        return {
          now: cells[0] ?? "",
          after: cells[1] ?? "",
          source: {
            no: item.no,
            row: cells[0] ?? "",
            way: isNew ? `試算表新增一筆，不動 ${sheet}` : section.title,
            sheet: isNew ? undefined : sheet,
            locals: cells.slice(2, 5),
            note: note.replace(ASK_NOTE, "").trim(),
          } satisfies PortalWordSource,
        }
      })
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

/** 一種情況 → 補上譯文與去哪裡改，還沒決定的與沒變的都沒有 */
const toBoardCase = (item: PortalWordCase) => {
  const { now, after = "" } = item
  const sources = findPortalSources({ now, after })
  return { ...item, sources, locals: sources[0]?.locals ?? [] }
}

/** 一個字 → 大圖上點得開的字，格子裡會變的字一起列出去哪裡改 */
const toBoardWord = (
  id: string,
  { note = "", wait, also, ...word }: PortalWord,
  row?: string,
): PortalBoardWord => {
  const { now, after } = word
  const sources = findPortalSources(word)
  const cases = word.cases?.map(toBoardCase)

  return {
    id,
    row,
    now,
    after,
    isMore: false,
    isHold: isPortalHold({ now, after, note }),
    locals: sources[0]?.locals ?? [],
    // 同一節有兩列舊字一樣時，跳過去是同一個地方，只留一個
    sources: [
      ...sources,
      ...(cases ?? []).flatMap((item) => item.sources),
    ].filter(
      ({ no, row }, i, all) =>
        all.findIndex((it) => it.no === no && it.row === row) === i,
    ),
    note,
    cases,
    wait,
    also,
    pending: wait ? "wait" : undefined,
  }
}

/** 一條麵包屑 → 點得開的字：一層一層查譯文，查不到的是這次沒改的那一層 */
const toCrumbWord = (
  id: string,
  { now, after, note = "", cases, also }: PortalWord,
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
    // 舊的每一種都一樣，字卡上面寫過了
    cases: cases?.map((item) => ({
      ...item,
      now: "",
      locals: [],
      sources: [],
    })),
    also,
  }
}

/** 這是某個字的其中一種情況 */
const isPortalCase = (node: object): node is PortalCaseCell => "of" in node

/** 格子裡的一種情況 → 點了開整欄的那張字卡 */
const toPartWord = (
  words: PortalWord[],
  { of, now }: PortalCaseCell,
): PortalBoardWord[] =>
  (words[of - 1]?.cases ?? [])
    .filter((item) => item.now === now)
    .map(({ when, after }) => ({
      ...toBoardWord(`${of}.0`, { now, after: after ?? "" }, when),
      isPart: true,
      pending: after === undefined ? "ask" : undefined,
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
    // 名稱不變、格子裡的字會變的，照樣點得開
    if (after === now && !word.cases) return after
    // 改字清單沒有這一對 → 不是拆開的，是多出來的一行，跟原本那個字的說明無關
    const isExtra = i > 0 && !findPortalSources({ now, after }).length
    if (isExtra) return toBoardWord(id, { now: "", after })
    return { ...toBoardWord(id, { ...word, now, after }, row), isMore }
  })
}

/** 這是一對字 */
const isPortalPair = (node: object): node is PortalPair =>
  "now" in node && "after" in node

/** 示意圖裡每一格要改的字，照出現的順序 */
const collectCells = (node: unknown): Exclude<PortalCell, string>[] => {
  if (typeof node === "number") return [node]
  if (typeof node !== "object" || node === null) return []
  if (isPortalPair(node) || isPortalCase(node)) return [node]
  return Object.values(node).flatMap(collectCells)
}

/** 這一節頁面最上面的麵包屑，沒有就是不在頁面裡，或同一章前面放過了 */
const getCrumb = (page: PortalWordPage, at: number): PortalWord | undefined => {
  const pair = getPortalCrumb(page, at)
  if (!pair) return undefined
  const { now, after } = pair
  const cases = page.blocks[at]?.crumbCases

  return {
    now,
    after,
    cases,
    also: CRUMB_ALSO,
    // 分得出每一種情況的，說明就不用再寫
    note: cases
      ? undefined
      : CRUMB_WORDS.find(
          (word) => word.now === now && word.after.split("\n").includes(after),
        )?.note,
  }
}

/** 一個字 → 全部列出來的每一列：名稱自己一列，格子裡會變的一種一列 */
const toBoardRows = (
  word: PortalBoardWord,
  strips: PortalStrip[],
): PortalBoardRow[] => {
  const { id, now, after, locals, sources, cases = [], also, pending } = word
  const isCrumb = id === CRUMB_ID
  /** 不在表格裡的字，在畫面的哪裡 */
  const place = strips.find(({ cells }) =>
    cells.some(
      (cell) =>
        typeof cell !== "string" && id.startsWith(`${getPortalCellKey(cell)}.`),
    ),
  )?.place
  /** 跟這一列寫的不一樣的麵包屑 */
  const others = isCrumb ? cases.filter((item) => item.after !== after) : []

  return [
    ...(pending || now === after
      ? []
      : [
          {
            key: id,
            now,
            after,
            locals,
            also,
            source: sources[0],
            hint:
              place ??
              others.map((item) => `${item.when}：${item.after}`).join("\n"),
          },
        ]),
    ...cases.flatMap((item) =>
      isCrumb || !item.after || item.after === item.now
        ? []
        : [
            {
              key: `${id} ${item.when}`,
              now: item.now,
              after: item.after,
              locals: item.locals,
              also,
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

/** 一節的大圖：圖上的字與手機版的另一批字，都從這一節的資料與改字清單算 */
const toPortalBoard = (
  page: PortalWordPage,
  block: PortalWordBlock,
  at: number,
): PortalBoard => {
  const { words, phoneWords = [], lead, decided = [] } = block
  const { isCard = false } = page
  const { strips = [], shots } = PORTAL_SHOTS[block.no] ?? { shots: [] }

  const lines = new Map<string, PortalBoardLine[]>()
  const crumb = getCrumb(page, at)
  if (crumb) lines.set(getPortalCellKey(crumb), [toCrumbWord(CRUMB_ID, crumb)])
  collectCells(isCard ? [shots, strips] : [strips, shots]).forEach((cell) =>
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
    decided,
    crumb,
    isCard,
    strips: [
      ...(crumb && !isCard ? [{ place: "麵包屑", cells: [crumb] }] : []),
      ...strips,
    ],
    shots,
    lines,
    words: boardWords,
    groups: isCard
      ? toBoardGroups(boardWords.flatMap((word) => toBoardRows(word, strips)))
      : [],
    phoneWords: phoneWords.map((word, i) => toBoardWord(`phone.${i}`, word)),
  }
}

/** 每一節的大圖，key 是小節編號 */
export const PORTAL_BOARDS: Record<string, PortalBoard> = Object.fromEntries(
  PAGES.flatMap((page) =>
    page.blocks.map((block, i) => [block.no, toPortalBoard(page, block, i)]),
  ),
)
