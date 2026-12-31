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

/** 格子裡的一種情況 → 一列，英文沒變的沒有新譯文 */
const toCaseRow = ({
  when,
  now,
  after,
  locals,
  sources,
}: PortalBoardCase): PortalCardRow => {
  const row = { key: when, label: when, now, after, sources }
  if (after === now)
    return { ...row, locals: [], rest: "英文不變，這次沒有新譯文" }
  return { ...row, locals }
}

/** 先不要改的字：現在的字與等哪一題 → 要改的話換成什麼 */
const toHoldRows = (
  { row, now, after, locals, sources }: PortalBoardWord,
  asks: PortalBoardAsk[],
): PortalCardRow[] => [
  {
    key: "now",
    label: "現在",
    now,
    locals: [],
    isHold: true,
    asks: findAsks(asks, row),
    sources: [],
  },
  {
    key: "later",
    label: "要改的話",
    after,
    locals,
    sources,
    isLater: true,
  },
]

/** 要改的字：名稱有改的一列，手機版存的另一筆一列 */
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
      rest: after ? undefined : "直接拿掉，不用準備譯文",
      sources,
    },
    ...phone.map((item) => ({
      key: `手機版 ${item.place}`,
      label: item.place,
      now: item.now,
      after,
      locals: [],
      rest: "譯文同上",
      sources: item.sources,
    })),
  ]
}

/** 點開一個字，面板裡的每一列 */
export const getPortalCardRows = (
  word: PortalBoardWord,
  asks: PortalBoardAsk[],
): PortalCardRow[] => [
  ...(word.isHold ? toHoldRows(word, asks) : toNameRows(word)),
  ...(word.cases ?? []).map(toCaseRow),
]
