import { PORTAL_BOARDS } from "../../board"
import type { PortalBoardAsk } from "../../types"
import { getSpecIndexKey } from "@/components/SpecPage/constants"
import { useSpec } from "@/components/SpecPage/context"
import { useMemo } from "react"

/** 一節大圖的圖與字、等回覆的題目 */
const useBoardState = (no: string) => {
  /** 整份內容的索引 */
  const { index } = useSpec()

  /** 這一節的圖與字 */
  const board = PORTAL_BOARDS[no]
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
    return [...new Set([...links, ...(index?.backlinks.get(no) ?? [])])].map(
      (link) => ({
        link,
        rows: byRow
          .filter((it) => it.links.includes(link))
          .map(({ row }) => row),
      }),
    )
  }, [board, index, no])

  return { board, asks }
}

export default useBoardState
