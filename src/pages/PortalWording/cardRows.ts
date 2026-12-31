import type {
  PortalBoardAsk,
  PortalBoardCase,
  PortalBoardWord,
  PortalCardRow,
} from "./types"

/** 問到這一列的題目 */
const findAsks = (asks: PortalBoardAsk[], row?: string) =>
  asks
    .filter(({ rows }) => row !== undefined && rows.includes(row))
    .map(({ link }) => link)

/** 名稱那一列叫什麼：只有一列的不用寫 */
const getNameLabel = ({ cases, phone }: PortalBoardWord) => {
  if (cases) return "欄名"
  if (phone.length) return "電腦版"
  return undefined
}

/** 格子裡的一種情況 → 一列；還沒決定的寫運營寫了什麼，英文沒變的沒有新譯文 */
const toCaseRow = (
  { when, now, after, note, locals, sources }: PortalBoardCase,
  asks: PortalBoardAsk[],
): PortalCardRow => {
  const row = { key: when, label: when, now, asks: [], sources }
  if (after === undefined)
    return {
      ...row,
      locals: [],
      rest: note,
      pending: "ask",
      asks: findAsks(asks, when),
    }
  if (after === now)
    return { ...row, after, locals: [], rest: "英文不變，這次沒有新譯文" }
  return { ...row, after, locals }
}

/** 還不能動的字：現在的字 → 手機版現在的字不一樣的 → 之後改成什麼 */
const toPendingRows = (
  { row, now, after, locals, sources, phone, pending }: PortalBoardWord,
  asks: PortalBoardAsk[],
): PortalCardRow[] => [
  {
    key: "now",
    label: "現在",
    now,
    locals: [],
    pending,
    asks: pending === "ask" ? findAsks(asks, row) : [],
    sources: [],
  },
  ...phone
    .filter((item) => item.now !== now)
    .map((item) => ({
      key: item.place,
      label: item.place,
      now: item.now,
      locals: [],
      asks: [],
      sources: [],
    })),
  {
    key: "later",
    label: pending === "hold" ? "之後改成" : "要改的話",
    after,
    locals,
    asks: [],
    sources: [
      ...sources,
      ...phone.flatMap((item) =>
        item.sources.map((source) => ({ ...source, place: "手機版" })),
      ),
    ],
    isLater: true,
  },
]

/** 沒有題目的字：名稱有改的一列，手機版存的另一筆一列 */
const toNameRows = (word: PortalBoardWord): PortalCardRow[] => {
  const { now, after, locals, sources, cases = [], phone } = word
  // 麵包屑的每一種情況都寫了整條，名稱不用再列一次
  if (cases.some((item) => item.now === now && item.after === after)) return []
  if (now === after) return []

  return [
    {
      key: "name",
      label: getNameLabel(word),
      now,
      after,
      locals,
      asks: [],
      sources,
    },
    ...phone.map((item) => ({
      key: `手機版 ${item.place}`,
      label: item.place,
      now: item.now,
      after,
      locals: [],
      rest: "譯文同上",
      asks: [],
      sources: item.sources,
    })),
  ]
}

/** 點開一個字，面板裡的每一列 */
export const getPortalCardRows = (
  word: PortalBoardWord,
  asks: PortalBoardAsk[],
): PortalCardRow[] => [
  ...(word.pending ? toPendingRows(word, asks) : toNameRows(word)),
  ...(word.cases ?? []).map((item) => toCaseRow(item, asks)),
]
