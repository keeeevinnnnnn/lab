import { PORTAL_BOARD_PAGES, PORTAL_BOARDS, PORTAL_CRUMB_ID } from "./board"
import { PORTAL_HOLD_LABEL, PORTAL_NONE, PORTAL_SHOTS } from "./constants"
import { findPortalOrders, findPortalSources } from "./fileWords"
import { getPortalCellKey } from "./shotCells"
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

/** 位置以這幾個字開頭的，收在手機版那一列 */
const PHONE = "手機版"
/** 手機版每一行的先後：一張卡片 → 點開的明細 → 總計 */
const PHONE_ORDER = ["卡片", "明細", "總計"]

/** 這個字有沒有要改 */
const isChanged = ({ now, after }: PortalPair) => now !== after

/** 圖上的字 → 細節裡點得開的字 */
const toDetailWord = (word: PortalBoardWord): PortalDetailWord => ({
  now: word.now,
  after: word.after,
  word,
  row: word.row ?? (word.now || PORTAL_NONE),
})

/** 動手前先看的事：先不要改的、要先等誰的，原因一樣的併成一件 */
const toStops = ({ words, waits = [] }: PortalWordBlock): PortalStop[] => {
  const items = [
    ...words.flatMap(({ now, after, hold, wait }) => [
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

/** 手機版不一樣的字：圖上沒畫的那幾行，再接每個字自己在手機版的另一筆，同一個位置的排一起 */
const toPhones = (places: PortalDetailPlace[], words: PortalBoardWord[]) => {
  const items = [
    ...places,
    ...words.flatMap((word) =>
      word.phone.map(({ place, now }) => ({
        place,
        words: [{ now, after: word.after, word, row: now, isPhone: true }],
      })),
    ),
  ]
  const lines = new Map<string, PortalDetailWord[]>()
  items.forEach(({ place, words: list }) => {
    const name = place.slice(PHONE.length)
    lines.set(name, [...(lines.get(name) ?? []), ...list])
  })
  const getOrder = (place: string) =>
    PHONE_ORDER.findIndex((name) => place.startsWith(name))

  return [...lines]
    .map(([place, list]) => ({ place, words: list }))
    .sort((a, b) => getOrder(a.place) - getOrder(b.place))
}

/** 這一節的字與圖上沒畫的字，要去改字清單的哪幾列，同一種改法合成一組 */
const toFiles = (
  words: PortalBoardWord[],
  unseenWords: PortalPair[] = [],
): PortalFileGroup[] => {
  const sources = [
    ...words.flatMap((word) => [
      ...(isChanged(word) ? word.sources : []),
      ...(word.cases ?? []).filter(isChanged).flatMap((it) => it.sources),
      ...word.phone.flatMap((it) => it.sources),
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
  const { mores = [], unseen = [], contents = [] } = block
  const { words, isStacked } = board
  const places = (PORTAL_SHOTS[block.no]?.strips ?? [])
    .map((strip) => toPlace(strip, board))
    .filter((it) => it.words.length)
  const plains = places.filter(({ place }) => !place.startsWith(PHONE))
  const phones = toPhones(
    places.filter(({ place }) => place.startsWith(PHONE)),
    words,
  )
  // 有列表的，麵包屑就畫在圖上
  const crumb = isStacked
    ? undefined
    : words.find((word) => word.id === PORTAL_CRUMB_ID && isChanged(word))

  return {
    stops: toStops(block),
    mores: [
      ...words.flatMap((word) => {
        const text = word.moreLine ?? word.more
        return text && isChanged(word)
          ? [{ word: toDetailWord(word), text }]
          : []
      }),
      ...mores.map((text) => ({ text })),
    ],
    crumb: crumb && toDetailWord(crumb),
    places: plains,
    phones,
    unseen,
    contents,
    orders: findPortalOrders(
      words.flatMap((word) => [
        word,
        ...(word.cases ?? []),
        ...word.phone.map(({ now }) => ({ now, after: word.after })),
      ]),
    ),
    files: toFiles(words, block.unseenWords),
    hiddenCount: [...plains, ...phones].reduce(
      (sum, it) => sum + it.words.length,
      0,
    ),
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
