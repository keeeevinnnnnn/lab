import { getReportColor } from "../../constants"
import { useReport } from "../../context"
import type { ChartTipRow } from "./types"

type ChartTipProps = {
  title: string
  rows: ChartTipRow[]
  /** 最下面多帶的一句 */
  more?: string | null
}

/** 圖表的滑鼠停留提示：標題 → 每條序列的值 → 補充 */
const ChartTip = ({ title, rows, more }: ChartTipProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <>
      <b>{t(title)}</b>
      {rows.map((row) => (
        <div key={row.name} className="report-tipRow">
          <span>
            {row.k && (
              <i
                className="report-tipSwatch"
                style={{ background: getReportColor(row.k) }}
              />
            )}
            {t(row.name)}
          </span>
          <span>
            <b>{t(row.value)}</b>
            {row.mark && ` ${t(row.mark)}`}
          </span>
        </div>
      ))}
      {more && <div className="report-tipMore">{t(more)}</div>}
    </>
  )
}

export default ChartTip
