import type { SpecBookGroup } from "../../types"
import { getSpecNavRange } from "@/components/SpecPage/constants"
import type { SpecSection } from "@/components/SpecPage/types"
import clsx from "clsx"

type GroupHeadProps = {
  /** 分類名稱 */
  name: string
  /** 這個分類裡的章 */
  sections: SpecSection[]
  /** 分類的說明 */
  group?: SpecBookGroup
}

/** 分類標題：名稱與一句說明 → 章號範圍，名稱放大襯在後面 */
const GroupHead = ({ name, sections, group }: GroupHeadProps) => (
  <header
    className={clsx(
      "specBook-group",
      group?.isNotes && "specBook-group--notes",
    )}
    data-name={name}
  >
    <div className="specBook-groupText">
      <h2 className="specBook-groupName">
        {name}
        {group?.isNotes && <span className="specBook-groupTag">不是規格</span>}
      </h2>
      {group && <p className="specBook-groupLead">{group.lead}</p>}
    </div>
    <span className="specBook-groupRange">
      {getSpecNavRange(sections)} · {sections.length} 章
    </span>
  </header>
)

export default GroupHead
