import { PORTAL_BOARDS } from "../../board"
import { PORTAL_ASK_LABEL } from "../../constants"
import { PORTAL_ASK_BRIEFS, PORTAL_PHONE_ASKS } from "../../contentOpen"
import { PORTAL_DETAILS } from "../../detail"
import type { PortalAskBrief, PortalBoardAsk } from "../../types"
import { getSpecIndexKey } from "@/components/SpecPage/constants"
import { useSpec } from "@/components/SpecPage/context"
import type { SpecBacklink } from "@/components/SpecPage/types"
import { useMemo } from "react"

/** 一題縮成的那一句話，沒有另外寫的用題目的原文 */
const getBrief = ({ row = "", text = "" }: SpecBacklink): PortalAskBrief =>
  PORTAL_ASK_BRIEFS.find((brief) => brief.row === row) ?? {
    row,
    who: PORTAL_ASK_LABEL,
    text,
  }

/** 一節大圖的圖與字、圖上看不到的細節、等回覆的題目 */
const useBoardState = (no: string) => {
  /** 整份內容的索引 */
  const { index } = useSpec()

  /** 這一節的圖與字 */
  const board = PORTAL_BOARDS[no]
  /** 圖上看不到的細節 */
  const detail = PORTAL_DETAILS[no]
  /** 這一節等回覆的題目：問到圖上某個字的照出現的順序，問整節的排最後 */
  const asks = useMemo<PortalBoardAsk[]>(() => {
    const byRow = [
      ...new Set(
        (board?.words ?? []).flatMap(({ row, cases = [] }) => [
          ...(row === undefined ? [] : [row]),
          ...cases.map(({ when }) => when),
        ]),
      ),
    ].map((row) => ({
      row,
      links: index?.backlinks.get(getSpecIndexKey(no, row)) ?? [],
    }))
    const links = byRow.flatMap((it) => it.links)
    return [...new Set([...links, ...(index?.backlinks.get(no) ?? [])])]
      .filter(({ row = "" }) => !PORTAL_PHONE_ASKS.includes(row))
      .map((link) => ({
        link,
        rows: byRow
          .filter((it) => it.links.includes(link))
          .map(({ row }) => row),
        brief: getBrief(link),
      }))
  }, [board, index, no])

  return { board, detail, asks }
}

export default useBoardState
