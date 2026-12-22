import { REPORT_FOLD } from "../../animations"
import { useReport } from "../../context"
import type { ReportTableData } from "../../types"
import Chart, { Legend } from "../Chart"
import { getChartTable } from "../Chart/constants"
import type { ChartSpec } from "../Chart/types"
import Rich, { Sources } from "../Rich"
import Table from "../Table"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useState, type ReactNode } from "react"

type FigurePartProps = {
  /** 這張小圖的名稱 */
  title: string
  chart: ChartSpec
}

/** 圖框裡並排的其中一張圖：名稱 → 圖例 → 圖 */
export const FigurePart = memo(({ title, chart }: FigurePartProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div className="report-figurePart">
      <div className="report-figureCap">{t(title)}</div>
      <Legend spec={chart} />
      <Chart spec={chart} />
    </div>
  )
})

type FigureProps = {
  /** 圖號，例如 6-1 */
  no: string
  title: string
  /** 標題右邊的單位或說明 */
  unit?: string
  /** 圖上方的一段說明 */
  lead?: string
  /** 一張標準的圖：自動帶圖例與資料表 */
  chart?: ChartSpec
  /** 出處編號，不給就寫本報告整理 */
  src?: string[]
  /** 出處右邊的一句註記 */
  foot?: string
  /** 資料表，給了就蓋掉圖自動產生的那張 */
  table?: ReportTableData
  /** 圖以外的內容，或自己排的圖 */
  children?: ReactNode
}

/** 圖框：圖號與標題 → 圖 → 出處與資料表 */
const Figure = memo(
  ({
    no,
    title,
    unit,
    lead,
    chart,
    src,
    foot,
    table,
    children,
  }: FigureProps) => {
    /** 換成目前顯示的文字 */
    const { t } = useReport()
    /** 資料表展開了 */
    const [isOpen, setIsOpen] = useState(false)

    /** 展開後顯示的資料表 */
    const data = table ?? (chart ? getChartTable(chart) : undefined)

    /** 點查看數據表 → 展開或收起 */
    const handleToggle = useMemoizedFn(() => setIsOpen((prev) => !prev))

    return (
      <figure className="report-figure">
        <figcaption className="report-figureHead">
          <span className="report-figureNo">
            {t("图")} {no}
          </span>
          <span className="report-figureTitle">{t(title)}</span>
          {unit && <span className="report-figureUnit">{t(unit)}</span>}
        </figcaption>

        {/* 圖：說明 → 圖例 → 圖 */}
        <div className="report-figureStage">
          {lead && (
            <p className="report-figureLead">
              <Rich text={lead} />
            </p>
          )}
          {chart && (
            <>
              <Legend spec={chart} />
              <Chart spec={chart} />
            </>
          )}
          {children}
        </div>

        <div className="report-figureFoot">
          <span>
            {t("资料来源：")}
            {src ? <Sources ids={src} /> : t("本报告整理")}
          </span>
          {foot && (
            <span>
              <Rich text={foot} />
            </span>
          )}
          {data && (
            <MotionButton className="report-figureBtn" onClick={handleToggle}>
              {t(isOpen ? "收起数据表" : "查看数据表")}
            </MotionButton>
          )}
        </div>

        {/* 資料表：展開了才顯示 */}
        <AnimatePresence initial={false}>
          {isOpen && data && (
            <motion.div className="report-figureTable" {...REPORT_FOLD}>
              <Table {...data} small />
            </motion.div>
          )}
        </AnimatePresence>
      </figure>
    )
  },
)

export default Figure
