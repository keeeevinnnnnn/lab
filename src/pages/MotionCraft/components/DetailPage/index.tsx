import { getMotionCraftCardPath } from "../../constants"
import { MOTION_CRAFT_DETAILS } from "../../details"
import { mapValues } from "lodash"
import { lazy } from "react"
import { Navigate, useParams } from "react-router-dom"

/** 每一件的對照頁，打開才載入 */
const DETAIL_PAGES = mapValues(MOTION_CRAFT_DETAILS, ({ load }) => lazy(load))

/** 對照頁的路由：照網址上的名字找到那一件 */
const DetailPage = () => {
  /** 網址上的名字 */
  const { name = "" } = useParams()

  /** 這一件的對照頁 */
  const Detail = DETAIL_PAGES[name]

  // 這一件沒有對照頁 → 回單件頁
  if (!Detail) return <Navigate to={getMotionCraftCardPath(name)} replace />

  return <Detail />
}

export default DetailPage
