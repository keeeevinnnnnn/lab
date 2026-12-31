import type { PortalCaseCell, PortalCell, PortalPair } from "./shotTypes"

/** 圖上一格要改的字，不含這次不改的純文字 */
type PortalMarkedCell = Exclude<PortalCell, string>

/** 這是某個字的其中一種情況 */
export const isPortalCase = (node: object): node is PortalCaseCell =>
  "of" in node

/** 這是一對字 */
export const isPortalPair = (node: object): node is PortalPair =>
  "now" in node && "after" in node

/** 圖上一格要改的字的代號 */
export const getPortalCellKey = (cell: PortalMarkedCell) => {
  if (typeof cell === "number") return `${cell}`
  if (isPortalCase(cell)) return `${cell.of} ${cell.now}`
  return `${cell.now} → ${cell.after}`
}

/** 示意圖裡每一格要改的字，照出現的順序 */
export const collectPortalCells = (node: unknown): PortalMarkedCell[] => {
  if (typeof node === "number") return [node]
  if (typeof node !== "object" || node === null) return []
  if (isPortalPair(node) || isPortalCase(node)) return [node]
  return Object.values(node).flatMap(collectPortalCells)
}
