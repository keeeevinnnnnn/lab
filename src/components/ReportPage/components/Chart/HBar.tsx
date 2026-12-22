import { REPORT_CHART_VIEW, REPORT_HBAR_GROW } from "../../animations"
import {
  formatReportNumber,
  formatReportSigned,
  getReportColor,
} from "../../constants"
import { useReport, useReportTip } from "../../context"
import { Tag } from "../Rich"
import ChartTip from "./Tip"
import type { HBarSpec } from "./types"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo } from "react"

/** 漲跌色的 class */
const getSignClass = (value: number) => {
  if (value > 0) return "report-up"
  if (value < 0) return "report-down"
  return undefined
}

type HBarProps = {
  spec: HBarSpec
}

/** 橫條圖：一列一項，正負值共用一條零線 */
const HBar = memo(({ spec }: HBarProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()
  const bindTip = useReportTip()

  const dec = spec.dec ?? 1
  const unit = spec.pct ? "%" : ""
  const values = spec.rows.map((row) => row.v)
  const min = Math.min(0, ...values)
  const max = Math.max(0, ...values, spec.max ?? 0)
  const range = max - min || 1
  /** 零線在橫軸的百分之幾 */
  const zero = (-min / range) * 100

  return (
    <motion.div className="report-hbar" {...REPORT_CHART_VIEW}>
      {spec.rows.map((row, index) => {
        const size = (Math.abs(row.v) / range) * 100
        const text =
          row.txt ??
          (spec.sign
            ? formatReportSigned(row.v, dec)
            : formatReportNumber(row.v, dec)) + unit

        return (
          <div
            key={row.l + (row.sub ?? "")}
            className="report-hbarRow"
            {...bindTip(
              <ChartTip
                title={row.l}
                rows={[
                  {
                    name: spec.unit ?? "数值",
                    value: text,
                    mark: row.d ? "推算" : undefined,
                  },
                ]}
                more={row.tip}
              />,
            )}
          >
            <div className="report-hbarName">
              {t(row.l)}
              {row.sub && <small>{t(row.sub)}</small>}
            </div>
            <div className="report-hbarTrack">
              {min < 0 && (
                <span
                  className="report-hbarZero"
                  style={{ left: `${zero}%` }}
                />
              )}
              {row.v !== 0 && (
                <motion.i
                  className={clsx(
                    "report-hbarFill",
                    row.v < 0 && "report-hbarFill--neg",
                    row.d && "report-hbarFill--derived",
                  )}
                  style={{
                    left: `${row.v >= 0 ? zero : zero - size}%`,
                    width: `${Math.max(size, 0.6)}%`,
                    backgroundColor: getReportColor(row.k ?? spec.k),
                    originX: row.v >= 0 ? 0 : 1,
                  }}
                  variants={REPORT_HBAR_GROW}
                  custom={index}
                />
              )}
            </div>
            <div
              className={clsx(
                "report-hbarValue",
                spec.sign && getSignClass(row.v),
              )}
            >
              {t(text)}
              {row.d && <Tag kind="d" />}
            </div>
          </div>
        )
      })}
    </motion.div>
  )
})

export default HBar
