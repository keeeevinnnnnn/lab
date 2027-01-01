import type { PortalBoardAsk, PortalBoardWord, PortalWordState } from "./types"

/** 問到這個新字的那一題 */
export const findPortalAsk = (asks: PortalBoardAsk[], after: string) =>
  asks.find(({ brief }) => brief.words?.includes(after))

/** 這個字要掛哪一種記號，不用先看什麼的沒有 */
export const getPortalWordState = (
  asks: PortalBoardAsk[],
  { after, wait }: Pick<PortalBoardWord, "after" | "wait">,
): PortalWordState | undefined => {
  if (wait) return "wait"
  return findPortalAsk(asks, after) ? "ask" : undefined
}
