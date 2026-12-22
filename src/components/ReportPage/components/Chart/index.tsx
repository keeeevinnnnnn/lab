import { getReportColor } from "../../constants"
import { useReport } from "../../context"
import HBar from "./HBar"
import Line from "./Line"
import Seg from "./Seg"
import VBar from "./VBar"
import { CHART_HEIGHT, CHART_MIN_WIDTH, getChartLegend } from "./constants"
import type { ChartSpec } from "./types"
import { useSize } from "ahooks"
import { memo, useRef } from "react"

type ChartProps = {
  spec: ChartSpec
}

/** 圖例：有東西要說明才顯示 */
export const Legend = memo(({ spec }: ChartProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()
  const items = getChartLegend(spec)

  if (!items.length) return null

  return (
    <div className="report-legend">
      {items.map((item) => (
        <span key={item.n}>
          <i
            className={`report-legendMark report-legendMark--${item.shape}`}
            style={item.k ? { background: getReportColor(item.k) } : undefined}
          />
          {t(item.n)}
        </span>
      ))}
    </div>
  )
})

/** 一張圖，照種類畫 */
const Chart = memo(({ spec }: ChartProps) => {
  /** 量圖寬用的外框 */
  const boxRef = useRef<HTMLDivElement>(null)
  /** 外框的大小，還沒量到是 undefined */
  const size = useSize(boxRef)

  if (spec.type === "hbar") return <HBar spec={spec} />
  if (spec.type === "seg") return <Seg spec={spec} />

  const width = Math.max(CHART_MIN_WIDTH, Math.round(size?.width ?? 0))

  return (
    <div
      ref={boxRef}
      className="report-chart"
      style={{ minHeight: spec.h ?? CHART_HEIGHT }}
    >
      {size &&
        (spec.type === "vbar" ? (
          <VBar spec={spec} width={width} />
        ) : (
          <Line spec={spec} width={width} />
        ))}
    </div>
  )
})

export default Chart
