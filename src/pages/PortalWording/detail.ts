import { PORTAL_BOARD_PAGES, PORTAL_BOARDS } from "./board"
import { PORTAL_HOLD_LABEL, PORTAL_NONE, PORTAL_SHOTS } from "./constants"
import { findPortalSources } from "./fileWords"
import { collectPortalCells, getPortalCellKey } from "./shotCells"
import type { PortalPair, PortalStrip } from "./shotTypes"
import type {
  PortalBoard,
  PortalBoardWord,
  PortalDetail,
  PortalDetailPlace,
  PortalDetailWord,
  PortalFileGroup,
  PortalStop,
  PortalWordBlock,
  PortalWordSource,
} from "./types"

/** 位置以這幾個字開頭的，頁面上不列，只放進複製給 AI 的文字與改字清單 */
const PHONE = "手機版"

/** 圖上看不到、頁面上要列出來的地方 */
const getStrips = (no: string) =>
  (PORTAL_SHOTS[no]?.strips ?? []).filter(
    ({ place }) => !place.startsWith(PHONE),
  )

/** 這個字有沒有要改 */
const isChanged = ({ now, after }: PortalPair) => now !== after

/** 圖上的字 → 細節裡點得開的字 */
const toDetailWord = (word: PortalBoardWord): PortalDetailWord => ({
  now: word.now,
  after: word.after,
  word,
  row: word.row ?? (word.now || PORTAL_NONE),
})

/** 動手前先看的事：先不要改的、要先等誰的，原因一樣的併成一件；只在手機版的字不列 */
const toStops = ({ no, words, waits = [] }: PortalWordBlock): PortalStop[] => {
  /** 頁面上看得到的是第幾個字 */
  const seenKeys = collectPortalCells([
    PORTAL_SHOTS[no]?.shots,
    getStrips(no),
  ]).map(getPortalCellKey)
  const seenWords = words.filter((_, i) => seenKeys.includes(`${i + 1}`))
  const items = [
    ...seenWords.flatMap(({ now, after, hold, wait }) => [
      ...(hold
        ? [{ label: PORTAL_HOLD_LABEL, text: hold, words: [now || after] }]
        : []),
      ...(wait ? [{ ...wait, words: [after || now] }] : []),
    ]),
    ...waits.map((wait) => ({ ...wait, words: [] })),
  ]
  const stops = new Map<string, PortalStop>()
  items.forEach((item) => {
    const prev = stops.get(item.text)?.words ?? []
    stops.set(item.text, { ...item, words: [...prev, ...item.words] })
  })
  return [...stops.values()]
}

/** 圖上看不到的一個地方 → 那裡要改的字；是某一欄的一種情況時，點了開整欄的那張字卡 */
const toPlace = (
  { place, cells }: PortalStrip,
  { lines, words }: PortalBoard,
): PortalDetailPlace => ({
  place,
  words: cells.flatMap((cell) =>
    typeof cell === "string"
      ? []
      : (lines.get(getPortalCellKey(cell)) ?? []).flatMap((line) =>
          typeof line === "string"
            ? []
            : {
                ...toDetailWord(line),
                word: words.find(({ id }) => id === line.id) ?? line,
              },
        ),
  ),
})

/** 這一節的字與圖上沒畫的字，要去改字清單的哪幾列，同一種改法合成一組 */
const toFiles = (
  words: PortalBoardWord[],
  unseenWords: PortalPair[] = [],
): PortalFileGroup[] => {
  const sources = [
    ...words.flatMap((word) => [
      ...(isChanged(word) ? word.sources : []),
      ...(word.cases ?? []).filter(isChanged).flatMap((it) => it.sources),
      ...word.phoneSources,
    ]),
    ...unseenWords.flatMap(findPortalSources),
  ]
  const ways = new Map<string, Map<string, PortalWordSource>>()
  sources.forEach((source) => {
    const rows = ways.get(source.way.name) ?? new Map()
    ways.set(
      source.way.name,
      rows.set(`${source.no} ${source.rowExact}`, source),
    )
  })

  return [...ways.values()]
    .flatMap((rows) => {
      const list = [...rows.values()]
      const [first] = list
      if (!first) return []
      const nos = [...new Set(list.map(({ no }) => no))].sort((a, b) =>
        a.localeCompare(b, "en", { numeric: true }),
      )
      return {
        way: first.way,
        count: list.length,
        targets: nos.map((no) => {
          const same = list.filter((it) => it.no === no)
          return {
            no,
            row: same[0]?.rowFull,
            rows: same.map(({ rowExact }) => rowExact),
            isBare: false,
          }
        }),
      }
    })
    .sort((a, b) => a.way.order - b.way.order)
}

/** 一節的細節，都從這一節的資料與大圖算 */
const toPortalDetail = (
  block: PortalWordBlock,
  board: PortalBoard,
): PortalDetail => {
  const { no, words, unseenWords } = block
  const { mores = [], unseen = [], sames = [], contents = [] } = block

  return {
    stops: toStops(block),
    mores: [...words.flatMap(({ moreLine }) => moreLine ?? []), ...mores],
    places: getStrips(no)
      .map((strip) => toPlace(strip, board))
      .filter((it) => it.words.length),
    unseen,
    sames,
    contents,
    files: toFiles(board.words, unseenWords),
  }
}

/** 每一節的細節，key 是小節編號 */
export const PORTAL_DETAILS: Record<string, PortalDetail> = Object.fromEntries(
  PORTAL_BOARD_PAGES.flatMap(({ blocks }) =>
    blocks.flatMap((block) => {
      const board = PORTAL_BOARDS[block.no]
      return board ? [[block.no, toPortalDetail(block, board)]] : []
    }),
  ),
)
