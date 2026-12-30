import { PORTAL_BOARDS } from "../../board"
import type { PortalBoardAsk } from "../../types"
import { getSpecIndexKey } from "@/components/SpecPage/constants"
import { useSpec } from "@/components/SpecPage/context"
import { useMemoizedFn } from "ahooks"
import { useId, useMemo, useState } from "react"

/** 一節大圖的圖與字、等回覆的題目、展開哪一個字 */
const useBoardState = (no: string) => {
  /** 整份內容的索引 */
  const { index } = useSpec()
  /** 展開哪一個字，沒有就是收著 */
  const [openId, setOpenId] = useState<string>()
  /** 展開列的 id，給點得開的字指過去 */
  const detailsId = useId()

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

  /** 點一個字 → 展開它，再點一次收起 */
  const handleToggle = useMemoizedFn((id: string) =>
    setOpenId((prev) => (prev === id ? undefined : id)),
  )

  /** 圖上的字用的：麵包屑、每一格、題目、展開哪一個 */
  const context = useMemo(
    () => ({
      isCard: board?.isCard,
      crumb: board?.crumb,
      lines: board?.lines ?? new Map(),
      asks,
      openId,
      detailsId,
      onToggle: handleToggle,
    }),
    [asks, board, detailsId, handleToggle, openId],
  )

  return { board, context }
}

export default useBoardState
