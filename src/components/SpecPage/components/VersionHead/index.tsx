import { getSpecVersion } from "../../constants"
import type { SpecVersions } from "../../types"
import { memo } from "react"

type VersionHeadProps = {
  /** 欄名 */
  name: string
  /** 哪一欄是現在、哪一欄是改版後，沒有就不是新舊對照 */
  versions?: SpecVersions
  /** 這是第幾欄 */
  index: number
}

/** 表格的欄名：現在與改版後畫成標籤，其餘照原本的字 */
const VersionHead = memo(({ name, versions, index }: VersionHeadProps) => {
  /** 這一欄是哪一種 */
  const version = getSpecVersion(versions, index)

  if (!version || version === "local") return name

  /** 標籤上的字 & 旁邊的小字 */
  const [tag, sub] = name.split(" ")

  return (
    <>
      <span className={`specSection-verTag specSection-verTag--${version}`}>
        {tag}
      </span>
      {sub && <span className="specSection-verSub">{sub}</span>}
    </>
  )
})

VersionHead.displayName = "VersionHead"

export default VersionHead
