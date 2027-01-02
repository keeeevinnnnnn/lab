import type { PortalBoardCase, PortalBoardWord, PortalCardRow } from "./types"

/** 格子裡的一種情況 → 一列，英文沒變又沒有譯文的寫一句 */
const toCaseRow = ({
  when,
  now,
  after,
  locals,
  sources,
}: PortalBoardCase): PortalCardRow => {
  const row = { key: when, label: when, now, after, sources, locals }
  return after === now && !locals.length
    ? { ...row, rest: "英文不變，這次沒有新譯文" }
    : row
}

/** 先不要改的字：現在的字 → 要改的話換成什麼 */
const toHoldRows = ({
  now,
  after,
  locals,
  sources,
}: PortalBoardWord): PortalCardRow[] => [
  { key: "now", label: "現在", now, locals: [], isHold: true, sources: [] },
  {
    key: "later",
    label: "要改的話",
    after,
    locals,
    sources,
    isLater: true,
  },
]

/** 要改的字：名稱有改的一列，底下還有別種情況的才寫「欄名」 */
const toNameRows = ({
  now,
  after,
  locals,
  sources,
  cases = [],
}: PortalBoardWord): PortalCardRow[] => {
  // 麵包屑的每一種情況都寫了整條，名稱不用再列一次
  if (cases.some((item) => item.now === now && item.after === after)) return []
  if (now === after) return []

  return [
    {
      key: "name",
      label: cases.length ? "欄名" : undefined,
      now,
      after,
      locals,
      rest: after ? undefined : "直接拿掉，不用準備譯文",
      sources,
    },
  ]
}

/** 點開一個字，面板裡的每一列 */
export const getPortalCardRows = (word: PortalBoardWord): PortalCardRow[] => [
  ...(word.isHold ? toHoldRows(word) : toNameRows(word)),
  ...(word.cases ?? []).map(toCaseRow),
]
