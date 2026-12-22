import { formatReportNumber } from "../../constants"
import type { ReportTableData } from "../../types"
import type { ChartLegendItem, ChartSeries, ChartSpec } from "./types"
import { scaleLinear } from "d3-scale"

/** 圖寬量不到時的下限 */
export const CHART_MIN_WIDTH = 280
/** 直條圖與折線圖的預設圖高 */
export const CHART_HEIGHT = 250
/** 柱子最粗 */
export const CHART_BAR_MAX = 24
/** 同一期並排的柱子之間留的縫 */
export const CHART_BAR_GAP = 2
/** 柱頂的圓角 */
const CHART_BAR_RADIUS = 4

/** 推算值在這張圖的叫法 */
const getDerivedLabel = (spec: { dt?: string }) => spec.dt ?? "推算"

/** 這一期是不是推算出來的 */
export const isChartDerived = (series: ChartSeries, index: number) =>
  series.d?.includes(index) ?? false

/** 縱軸：值的範圍取整到好讀的刻度，回傳換算函數與刻度 */
export const getChartAxis = (
  values: number[],
  range: [number, number],
  fixed?: { min: number; max: number; step?: number },
) => {
  if (fixed) {
    const step = fixed.step ?? (fixed.max - fixed.min) / 4
    const count = Math.round((fixed.max - fixed.min) / step)
    return {
      y: scaleLinear().domain([fixed.min, fixed.max]).range(range),
      ticks: Array.from({ length: count + 1 }, (_, i) =>
        Number((fixed.min + step * i).toFixed(6)),
      ),
      step,
    }
  }
  const y = scaleLinear()
    .domain([Math.min(0, ...values), Math.max(0, ...values)])
    .nice(4)
    .range(range)
  const ticks = y.ticks(4)
  return { y, ticks, step: (ticks[1] ?? 1) - (ticks[0] ?? 0) }
}

/** 縱軸刻度的文字：間隔不到 1 才帶小數 */
export const formatChartTick = (value: number, step: number, pct?: boolean) =>
  formatReportNumber(value, step < 1 ? 1 : 0) + (pct ? "%" : "")

/** 一根柱子的外框：基線那一端是直角，資料那一端是圓角 */
export const buildChartBarPath = (
  x: number,
  base: number,
  tip: number,
  width: number,
) => {
  const height = Math.abs(tip - base)
  if (height < 0.6) return ""
  const r = Math.min(CHART_BAR_RADIUS, width / 2, height)
  const dir = tip < base ? 1 : -1
  return `M${x},${base}V${tip + dir * r}Q${x},${tip} ${x + r},${tip}H${x + width - r}Q${x + width},${tip} ${x + width},${tip + dir * r}V${base}Z`
}

/** 圖例：兩條以上的序列才列名稱，有推算值就多一項說明 */
export const getChartLegend = (spec: ChartSpec): ChartLegendItem[] => {
  if (spec.type === "hbar")
    return (spec.lgd ?? []).map((item) => ({ ...item, shape: "box" }))
  if (spec.type === "seg")
    return spec.rows[0].parts.map((part) => ({
      n: part.n,
      k: part.k,
      shape: "box",
    }))

  const isLine = spec.type === "line"
  const items: ChartLegendItem[] =
    spec.series.length > 1
      ? spec.series.map((series) => ({
          n: series.n,
          k: series.k,
          shape: isLine ? "line" : "box",
        }))
      : []
  if (spec.series.some((series) => series.d?.length))
    items.push({
      n: `${isLine ? "空心点" : "斜纹"} = ${getDerivedLabel(spec)}值`,
      shape: isLine ? "hollow" : "hatch",
    })
  return items
}

/** 資料表：圖裡的每個數都列出來 */
export const getChartTable = (spec: ChartSpec): ReportTableData => {
  const dec = spec.dec ?? 1

  if (spec.type === "hbar") {
    const unit = spec.pct ? "%" : ""
    return {
      head: [
        spec.hl0 ?? "项目",
        {
          t: spec.hl1 ?? `数值${spec.unit ? `（${spec.unit}）` : ""}`,
          n: true,
        },
        "说明",
      ],
      rows: spec.rows.map((row) => [
        row.l + (row.sub ? `（${row.sub}）` : ""),
        (row.txt ?? formatReportNumber(row.v, dec) + unit) +
          (row.d ? " 推算" : ""),
        row.tip ?? "",
      ]),
    }
  }

  if (spec.type === "seg")
    return {
      head: ["", ...spec.rows[0].parts.map((part) => ({ t: part.n, n: true }))],
      rows: spec.rows.map((row) => [
        row.l,
        ...row.parts.map(
          (part) =>
            formatReportNumber(part.v, dec) +
            (spec.unit ?? "") +
            (part.d ? " 推算" : ""),
        ),
      ]),
    }

  const unit = spec.pct ? "%" : ""
  return {
    head: [
      spec.cat ?? "期间",
      ...spec.series.map((series) => ({ t: series.n, n: true })),
    ],
    rows: spec.cats.map((cat, index) => [
      cat,
      ...spec.series.map((series) => {
        const value = series.v[index]
        if (value === null) return "—"
        return (
          formatReportNumber(value, dec) +
          unit +
          (isChartDerived(series, index) ? ` ${getDerivedLabel(spec)}` : "")
        )
      }),
    ]),
  }
}

/** 直條圖與折線圖某一期的提示內容 */
export const getChartTipRows = (
  spec: Extract<ChartSpec, { type: "vbar" | "line" }>,
  index: number,
) =>
  spec.series.flatMap((series) => {
    const value = series.v[index]
    if (value === null) return []
    return [
      {
        k: series.k,
        name: series.n,
        value: formatReportNumber(value, spec.dec ?? 1) + (spec.pct ? "%" : ""),
        mark: isChartDerived(series, index) ? getDerivedLabel(spec) : undefined,
      },
    ]
  })
