import type { PortalScreenColumn } from "./shotTypes"

/** 這一格跟上一列一樣 */
export const PORTAL_SAME = "⋯"

/** 一欄的示意資料：跟上一列一樣的，補成上一列的值 */
export const fillPortalValues = (values: PortalScreenColumn["values"]) => {
  const filled: typeof values = []
  values.forEach((value, i) =>
    filled.push(value === PORTAL_SAME ? (filled[i - 1] ?? "") : value),
  )
  return filled
}
