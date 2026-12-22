import { REPORT_CHART_VIEW, REPORT_SEG_REVEAL } from "../../animations"
import { formatReportNumber, getReportColor } from "../../constants"
import { useReport, useReportTip } from "../../context"
import ChartTip from "./Tip"
import type { SegSpec } from "./types"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo } from "react"

/** 佔比不到這個數的那一段，裡面不印數字 */
const SEG_LABEL_MIN_SHARE = 12

type SegProps = {
  spec: SegSpec
}

/** 佔比條：一列是一個整體，照比例切成幾段 */
const Seg = memo(({ spec }: SegProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()
  const bindTip = useReportTip()

  const dec = spec.dec ?? 1
  const unit = spec.unit ?? ""

  return (
    <motion.div className="report-seg" {...REPORT_CHART_VIEW}>
      {spec.rows.map((row, index) => {
        const total = row.parts.reduce((sum, part) => sum + part.v, 0)
        return (
          <div key={row.l} className="report-segRow">
            <div>{t(row.l)}</div>
            <div className="report-segClip">
              <motion.div
                className="report-segBar"
                variants={REPORT_SEG_REVEAL}
                custom={index}
              >
                {row.parts.map((part) => {
                  const share = (part.v / total) * 100
                  const text = formatReportNumber(part.v, dec) + unit
                  return (
                    <i
                      key={part.n}
                      className={clsx(
                        "report-segPart",
                        part.k === "mute" && "report-segPart--mute",
                      )}
                      style={{
                        flex: `${share} 1 0`,
                        background: getReportColor(part.k),
                      }}
                      {...bindTip(
                        <ChartTip
                          title={row.l}
                          rows={[
                            {
                              k: part.k,
                              name: part.n,
                              value: text,
                              mark: part.d ? "推算" : undefined,
                            },
                          ]}
                          more={part.tip}
                        />,
                      )}
                    >
                      {share >= SEG_LABEL_MIN_SHARE && text}
                    </i>
                  )
                })}
              </motion.div>
            </div>
          </div>
        )
      })}
    </motion.div>
  )
})

export default Seg
