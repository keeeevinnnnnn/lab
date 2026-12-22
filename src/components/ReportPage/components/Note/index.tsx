import { REPORT_NOTE } from "../../constants"
import { useReport } from "../../context"
import type { ReportNoteKind } from "../../types"
import Icon from "../Icon"
import Rich from "../Rich"
import { memo } from "react"

type NoteProps = {
  kind: ReportNoteKind
  /** 內容，照富文字的記號寫 */
  text: string
}

/** 旁註：要點、口徑、留意、讀法 */
const Note = memo(({ kind, text }: NoteProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()
  const { label, icon } = REPORT_NOTE[kind]

  return (
    <div className={`report-note report-note--${kind}`}>
      <div className="report-noteKind">
        <Icon name={icon} />
        {t(label)}
      </div>
      <Rich text={text} />
    </div>
  )
})

export default Note
