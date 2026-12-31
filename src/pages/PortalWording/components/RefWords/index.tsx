import { PORTAL_REFS_TABLE } from "../../contentDecided"
import Block from "@/components/SpecPage/components/Block"
import More from "@/components/SpecPage/components/More"

/** 參考圖跟表格寫得不一樣的字：平常收著，一頁一列 */
const RefWords = () => (
  <More label="全部列出來" count={`${PORTAL_REFS_TABLE.rows.length} 頁`}>
    <Block block={PORTAL_REFS_TABLE} />
  </More>
)

export default RefWords
