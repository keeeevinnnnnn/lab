import { stopDailySpecClick } from "../../constants"
import { memo } from "react"

type HistoryProps = {
  /** 這條規則的調整來由 */
  note: string
}

/** 調整紀錄：預設收著，點了才展開 */
const History = memo(({ note }: HistoryProps) => (
  <details className="specSection-history" onClick={stopDailySpecClick}>
    <summary>有調整</summary>
    <span>{note}</span>
  </details>
))

export default History
