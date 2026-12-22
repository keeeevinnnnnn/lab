import {
  REPORT_CHART_LABEL,
  REPORT_CHART_VIEW,
  REPORT_LINE_DRAW,
} from "../../animations"
import { formatReportNumber, getReportColor } from "../../constants"
import { useReport, useReportTip } from "../../context"
import ChartTip from "./Tip"
import {
  CHART_HEIGHT,
  formatChartTick,
  getChartAxis,
  getChartTipRows,
  isChartDerived,
} from "./constants"
import type { ChartSeries, LineSpec } from "./types"
import { line } from "d3-shape"
import { motion } from "framer-motion"
import { memo } from "react"

/** 末端標註之間至少隔開的高度 */
const END_LABEL_GAP = 15

/** 最後一個有資料的是第幾期 */
const getLastKnownIndex = (values: (number | null)[]) =>
  values.reduce<number>((last, value, i) => (value === null ? last : i), -1)

/** 線的末端標註：照高度排好，擠在一起的往下推開 */
const getEndLabels = (series: ChartSeries[], y: (value: number) => number) => {
  const ends = series
    .flatMap((item) => {
      const index = getLastKnownIndex(item.v)
      const value = item.v[index]
      return value === null || value === undefined
        ? []
        : [{ item, index, value, top: y(value) }]
    })
    .sort((a, b) => a.top - b.top)
  return ends.map((end, i) => {
    const prev = ends[i - 1]
    if (prev && end.top - prev.top < END_LABEL_GAP)
      end.top = prev.top + END_LABEL_GAP
    return end
  })
}

/** 這一點要不要標數字：起點、最高、最低，沒有末端標註時再加終點 */
const isLabeledPoint = (
  item: ChartSeries,
  index: number,
  withLast: boolean,
) => {
  const value = item.v[index]
  const known = item.v.filter((v) => v !== null)
  if (value === null) return false
  return (
    index === item.v.findIndex((v) => v !== null) ||
    value === Math.max(...known) ||
    value === Math.min(...known) ||
    (withLast && index === getLastKnownIndex(item.v))
  )
}

type LineProps = {
  spec: LineSpec
  /** 圖寬 */
  width: number
}

/** 折線圖：可帶參考線與區間帶，推算值畫空心點 */
const Line = memo(({ spec, width }: LineProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()
  const bindTip = useReportTip()

  const { series, cats } = spec
  const height = spec.h ?? CHART_HEIGHT
  const dec = spec.dec ?? 1
  const unit = spec.pct ? "%" : ""
  /** 線的末端標名稱與數字：圖太窄又有好幾條線時不標 */
  const hasEnd = spec.end !== false && !(width < 480 && series.length > 1)
  const margin = {
    l: 46,
    r: hasEnd ? (spec.rm ?? Math.min(112, width * 0.26)) : 16,
    t: 20,
    b: 30,
  }
  const plotWidth = width - margin.l - margin.r
  const values = [
    ...series.flatMap((item) => item.v.filter((v) => v !== null)),
    ...(spec.band ? [spec.band.lo, spec.band.hi] : []),
    ...(spec.refs ?? []).map((ref) => ref.v),
  ]
  const fixed =
    spec.min !== undefined && spec.max !== undefined
      ? { min: spec.min, max: spec.max, step: spec.step }
      : undefined
  const { y, ticks, step } = getChartAxis(
    values,
    [height - margin.b, margin.t],
    fixed,
  )
  const x = (index: number) =>
    margin.l + (plotWidth * (index + 0.5)) / cats.length
  /** 一條線的路徑，沒有資料的那幾期斷開 */
  const buildPath = line<number | null>()
    .defined((value) => value !== null)
    .x((_, index) => x(index))
    .y((value) => y(value ?? 0))
  const ends = hasEnd ? getEndLabels(series, y) : []

  return (
    <motion.svg
      className="report-chartSvg"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      {...REPORT_CHART_VIEW}
    >
      {/* 橫格線與縱軸刻度 */}
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            className={tick === 0 ? "report-chartAxis" : "report-chartGrid"}
            x1={margin.l}
            x2={width - margin.r}
            y1={y(tick)}
            y2={y(tick)}
          />
          <text x={margin.l - 8} y={y(tick) + 4} textAnchor="end">
            {formatChartTick(tick, step, spec.pct)}
          </text>
        </g>
      ))}

      {/* 區間帶 */}
      {spec.band && (
        <>
          <rect
            className="report-chartBand"
            x={margin.l}
            y={y(spec.band.hi)}
            width={plotWidth}
            height={y(spec.band.lo) - y(spec.band.hi)}
          />
          <text x={margin.l + 6} y={y(spec.band.hi) + 14}>
            {t(spec.band.n)}
          </text>
        </>
      )}

      {/* 參考線 */}
      {spec.refs?.map((ref) => (
        <g key={ref.n}>
          <line
            className="report-chartRef"
            x1={margin.l}
            x2={width - margin.r}
            y1={y(ref.v)}
            y2={y(ref.v)}
          />
          <text x={margin.l + 6} y={y(ref.v) + (ref.below ? 15 : -6)}>
            {t(ref.n)}
          </text>
        </g>
      ))}

      {/* 期名 */}
      {cats.map((cat, i) => (
        <text
          key={cat}
          className={
            plotWidth / cats.length < 44 ? "report-chartCat--small" : undefined
          }
          x={x(i)}
          y={height - 9}
          textAnchor="middle"
        >
          {t(cat)}
        </text>
      ))}

      {/* 每條序列：線 → 圓點 → 點上的數字 */}
      {series.map((item, j) => (
        <g key={item.n}>
          <motion.path
            d={buildPath(item.v) ?? ""}
            fill="none"
            stroke={getReportColor(item.k)}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            variants={REPORT_LINE_DRAW}
            custom={j}
          />
          {item.v.map((value, i) => {
            if (value === null) return null
            const isDerived = isChartDerived(item, i)
            return (
              <motion.circle
                key={i}
                cx={x(i)}
                cy={y(value)}
                r={isDerived ? 3.6 : 4.4}
                fill={isDerived ? "var(--ui-demo-bg)" : getReportColor(item.k)}
                stroke={
                  isDerived ? getReportColor(item.k) : "var(--ui-demo-bg)"
                }
                strokeWidth="2"
                variants={REPORT_CHART_LABEL}
                custom={i}
              />
            )
          })}
          {spec.ptl &&
            item.v.map((value, i) => {
              if (value === null || !isLabeledPoint(item, i, !hasEnd))
                return null
              const known = item.v.filter((v) => v !== null)
              /** 最低點的數字放在點的下面 */
              const isLowest =
                value === Math.min(...known) && value !== Math.max(...known)
              return (
                <motion.text
                  key={i}
                  className="report-chartValue"
                  x={x(i)}
                  y={isLowest ? y(value) + 19 : y(value) - 10}
                  textAnchor="middle"
                  variants={REPORT_CHART_LABEL}
                  custom={i}
                >
                  {formatReportNumber(value, dec) + unit}
                </motion.text>
              )
            })}
        </g>
      ))}

      {/* 線的末端標註 */}
      {ends.map((end) => (
        <motion.g
          key={end.item.n}
          variants={REPORT_CHART_LABEL}
          custom={cats.length}
        >
          {series.length > 1 && (
            <circle
              cx={x(end.index) + 13}
              cy={end.top}
              r={3}
              fill={getReportColor(end.item.k)}
            />
          )}
          <text
            className="report-chartValue"
            x={x(end.index) + (series.length > 1 ? 20 : 10)}
            y={end.top + 4}
          >
            {(series.length > 1 ? `${t(end.item.n)} ` : "") +
              formatReportNumber(end.value, dec) +
              unit}
          </text>
        </motion.g>
      ))}

      {/* 每一期：對位線與接滑鼠的透明框 */}
      {cats.map((cat, i) => (
        <g key={cat} className="report-chartHover">
          <line
            className="report-chartCross"
            x1={x(i)}
            x2={x(i)}
            y1={margin.t}
            y2={height - margin.b}
          />
          <rect
            x={margin.l + (plotWidth * i) / cats.length}
            y={margin.t}
            width={plotWidth / cats.length}
            height={height - margin.t - margin.b}
            fill="transparent"
            {...bindTip(
              <ChartTip
                title={cat}
                rows={getChartTipRows(spec, i)}
                more={spec.tips?.[i]}
              />,
            )}
          />
        </g>
      ))}
    </motion.svg>
  )
})

export default Line
