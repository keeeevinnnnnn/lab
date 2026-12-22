import {
  REPORT_BAR_GROW,
  REPORT_CHART_LABEL,
  REPORT_CHART_VIEW,
} from "../../animations"
import { formatReportNumber, getReportColor } from "../../constants"
import { useReport, useReportTip } from "../../context"
import ChartTip from "./Tip"
import {
  buildChartBarPath,
  CHART_BAR_GAP,
  CHART_BAR_MAX,
  CHART_HEIGHT,
  formatChartTick,
  getChartAxis,
  getChartTipRows,
  isChartDerived,
} from "./constants"
import type { VBarSpec } from "./types"
import { motion } from "framer-motion"
import { memo, useId } from "react"

type VBarProps = {
  spec: VBarSpec
  /** 圖寬 */
  width: number
}

/** 直條圖：並排或堆疊，推算值畫斜紋 */
const VBar = memo(({ spec, width }: VBarProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()
  /** 斜紋圖樣的 id 開頭 */
  const patternId = useId()
  const bindTip = useReportTip()

  const { series, cats } = spec
  const height = spec.h ?? CHART_HEIGHT
  const dec = spec.dec ?? 1
  const unit = spec.pct ? "%" : ""
  const margin = { l: 46, r: 8, t: spec.flags ? 38 : 24, b: 30 }
  const band = (width - margin.l - margin.r) / cats.length
  /** 堆疊看每一期的合計，並排看每一個值 */
  const values = spec.stack
    ? cats.map((_, i) =>
        series.reduce((sum, item) => sum + Math.max(0, item.v[i] ?? 0), 0),
      )
    : series.flatMap((item) => item.v.filter((v) => v !== null))
  const fixed =
    spec.min !== undefined && spec.max !== undefined
      ? { min: spec.min, max: spec.max }
      : undefined
  const { y, ticks, step } = getChartAxis(
    values,
    [height - margin.b, margin.t],
    fixed,
  )
  const count = series.length
  const barWidth = Math.max(
    5,
    Math.min(
      CHART_BAR_MAX,
      spec.stack
        ? band * 0.6
        : (band * 0.74 - (count - 1) * CHART_BAR_GAP) / count,
    ),
  )
  const groupWidth = spec.stack
    ? barWidth
    : count * barWidth + (count - 1) * CHART_BAR_GAP
  /** 柱頂標不標數字 */
  const hasLabel =
    spec.lab !== false &&
    (count === 1 || spec.stack || cats.length * count <= 8 || spec.lab === true)

  return (
    <motion.svg
      className="report-chartSvg"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      {...REPORT_CHART_VIEW}
    >
      {/* 推算值的斜紋，一條序列一個 */}
      <defs>
        {series.map((item, j) => (
          <pattern
            key={j}
            id={`${patternId}${j}`}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect
              width="5"
              height="5"
              fill={getReportColor(item.k)}
              opacity=".3"
            />
            <rect width="2" height="5" fill={getReportColor(item.k)} />
          </pattern>
        ))}
      </defs>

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

      {/* 每一期：柱子 → 數字 → 期名 → 接滑鼠的透明框 */}
      {cats.map((cat, i) => {
        const x0 = margin.l + band * i + (band - groupWidth) / 2
        const center = margin.l + band * i + band / 2
        const total = values[i] ?? 0
        /** 堆疊時每一段疊到哪 */
        let stacked = 0
        /** 堆疊時最上面是哪一段 */
        const topIndex = series.reduce(
          (last, item, j) => ((item.v[i] ?? 0) > 0 ? j : last),
          -1,
        )

        return (
          <g key={cat}>
            {spec.stack ? (
              <motion.g
                variants={REPORT_BAR_GROW}
                custom={i}
                style={{ originY: 1 }}
              >
                {series.map((item, j) => {
                  const value = item.v[i] ?? 0
                  if (value <= 0) return null
                  const from = y(stacked)
                  stacked += value
                  const to = y(stacked)
                  // 每一段之間留一道底色的縫，最上面那段才有圓角
                  const gap = j === topIndex ? 0 : CHART_BAR_GAP
                  return (
                    <path
                      key={j}
                      d={
                        j === topIndex
                          ? buildChartBarPath(x0, from, to, barWidth)
                          : `M${x0},${from}V${to + gap}H${x0 + barWidth}V${from}Z`
                      }
                      fill={getReportColor(item.k)}
                    />
                  )
                })}
              </motion.g>
            ) : (
              series.map((item, j) => {
                const value = item.v[i]
                if (value === null) return null
                const x = x0 + j * (barWidth + CHART_BAR_GAP)
                /** 兩條序列並排時，數字各往外側靠 */
                const anchor =
                  count === 2 ? (j === 0 ? "end" : "start") : "middle"
                const labelX =
                  count === 2 ? (j === 0 ? x + barWidth : x) : x + barWidth / 2
                return (
                  <g key={j}>
                    <motion.path
                      d={buildChartBarPath(x, y(0), y(value), barWidth)}
                      fill={
                        isChartDerived(item, i)
                          ? `url(#${patternId}${j})`
                          : getReportColor(item.k)
                      }
                      variants={REPORT_BAR_GROW}
                      custom={i}
                      style={{ originY: value >= 0 ? 1 : 0 }}
                    />
                    {hasLabel && (
                      <motion.text
                        className="report-chartValue"
                        x={labelX}
                        y={value >= 0 ? y(value) - 6 : y(value) + 15}
                        textAnchor={anchor}
                        variants={REPORT_CHART_LABEL}
                        custom={i}
                      >
                        {formatReportNumber(value, dec) + unit}
                      </motion.text>
                    )}
                    {j === 0 && spec.flags?.[i] && (
                      <motion.text
                        className="report-chartFlag"
                        x={x + barWidth / 2}
                        y={y(value) - 21}
                        textAnchor="middle"
                        variants={REPORT_CHART_LABEL}
                        custom={i}
                      >
                        {t(spec.flags[i])}
                      </motion.text>
                    )}
                  </g>
                )
              })
            )}

            {spec.stack && hasLabel && (
              <motion.text
                className="report-chartValue"
                x={center}
                y={y(total) - 6}
                textAnchor="middle"
                variants={REPORT_CHART_LABEL}
                custom={i}
              >
                {formatReportNumber(total, dec)}
              </motion.text>
            )}

            <text
              className={band < 44 ? "report-chartCat--small" : undefined}
              x={center}
              y={height - 9}
              textAnchor="middle"
            >
              {t(cat)}
            </text>
            <rect
              x={margin.l + band * i}
              y={margin.t}
              width={band}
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
        )
      })}
    </motion.svg>
  )
})

export default VBar
