import type {
  PortalBoardAsk,
  PortalBoardWord,
  PortalDetailWord,
  PortalWordState,
} from "./types"

/** 問到這個字的那一題；只問手機版那一格的，點開整個字的面板也要帶出來 */
export const findPortalAsk = (
  asks: PortalBoardAsk[],
  { after, phone }: Pick<PortalBoardWord, "after" | "phone">,
) =>
  asks.find(
    ({ brief: { words = [], phones = [] } }) =>
      words.includes(after) || phone.some(({ now }) => phones.includes(now)),
  )

/** 圖上的這個字要掛哪一種記號，不用先看什麼的沒有 */
export const getPortalWordState = (
  asks: PortalBoardAsk[],
  { after, wait }: Pick<PortalBoardWord, "after" | "wait">,
): PortalWordState | undefined => {
  if (wait) return "wait"
  return findPortalAsk(asks, { after, phone: [] }) ? "ask" : undefined
}

/** 細節裡的這個字要掛哪一種記號：手機版的那一筆另外看有沒有問到它 */
export const getPortalDetailState = (
  asks: PortalBoardAsk[],
  { now, after, word, isPhone }: PortalDetailWord,
): PortalWordState | undefined =>
  isPhone && asks.some(({ brief: { phones = [] } }) => phones.includes(now))
    ? "ask"
    : getPortalWordState(asks, { after, wait: word.wait })
