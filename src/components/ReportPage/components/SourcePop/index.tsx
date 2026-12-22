import { REPORT_POP } from "../../animations"
import { useReport } from "../../context"
import type { ReportSource } from "../../types"
import MotionButton from "@/components/MotionButton"
import { motion } from "framer-motion"
import { memo, type CSSProperties } from "react"

type SourcePopProps = {
  source: ReportSource
  /** 浮層擺在哪，連同從哪一角長出來 */
  style: CSSProperties
  /** 點到出處頁查看 */
  onGo: () => void
}

/** 出處浮層：分級與日期 → 發布方與標題 → 打開原文、到出處頁 */
const SourcePop = memo(({ source, style, onGo }: SourcePopProps) => {
  /** 換成目前顯示的文字 & 分級名稱 */
  const { t, tiers } = useReport()

  return (
    <motion.div className="reportPage-pop" style={style} {...REPORT_POP}>
      <div className="reportPage-popMeta">
        <span className={`report-tier report-tier--${source.tier}`}>
          {source.tier}
        </span>
        <span>{t(tiers[source.tier] ?? "")}</span>
        <span>{source.date}</span>
      </div>
      <div className="reportPage-popTitle">
        {t(`${source.pub}：${source.title}`)}
      </div>
      <div className="reportPage-popActions">
        {source.url ? (
          <a
            className="report-link"
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("打开原文")}
          </a>
        ) : (
          <span>{t("项目内文档，无外部链接")}</span>
        )}
        <MotionButton className="reportPage-popGo" onClick={onGo}>
          {t("到出处页查看")}
        </MotionButton>
      </div>
    </motion.div>
  )
})

export default SourcePop
