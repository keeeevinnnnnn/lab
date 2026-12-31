import { getSpecRowLinks, SPEC_PENDING_LABEL } from "../../constants"
import { useSpec } from "../../context"
import { memo } from "react"

type RowMarkProps = {
  /** 這一列每一格的字 */
  cells: string[]
  /** 這一列的新字還沒決定 */
  isPending?: boolean
}

/** 規則表的一列還有事沒定：列名下標一顆，新舊對照的表標在新字下面，沒有就不顯示 */
const RowMark = memo(({ cells, isPending }: RowMarkProps) => {
  /** 現在畫的小節 & 整份內容的索引 */
  const { itemNo, index } = useSpec()
  /** 指回這一列的每一句 */
  const links = itemNo && index ? getSpecRowLinks(index, itemNo, cells) : []

  if (!isPending && !links.length) return null

  return (
    <span
      className="specSection-rowMark"
      title={links.map((link) => `${link.name}：${link.text}`).join("\n")}
    >
      {isPending ? SPEC_PENDING_LABEL : links[0]?.label}
    </span>
  )
})

RowMark.displayName = "RowMark"

export default RowMark
