import { getSpecIndexKey, isSpecIndexCell } from "../../constants"
import type { SpecPeekView } from "../../peekContext"
import type { SpecIndex } from "../../types"

/** 剛打開的那一塊底下留的空，與那顆連結上面至少留的空 */
export const PEEK_REVEAL_GAP = { bottom: 24, top: 96 }

/** 現在開著的每一塊，照打開的順序；按 Esc 收最後一塊 */
export const peekStack: string[] = []

/**
 * 正在看的這一個叫什麼：編號與名稱，自己給的內容沒有編號。
 * 用在打開的那一塊的欄頭
 */
export const getPeekHead = (
  { target, custom }: SpecPeekView,
  index: SpecIndex | undefined,
) => {
  if (!target) return { name: custom?.title }
  const { no, row, rows } = target
  // 指到一題或一條 → 寫第幾題，其餘寫那一節的名稱
  const isOrdinal = !!row && rows.length === 1 && isSpecIndexCell(row)
  const key = isOrdinal ? getSpecIndexKey(no, row) : no
  return { no, name: index?.names.get(key) }
}
