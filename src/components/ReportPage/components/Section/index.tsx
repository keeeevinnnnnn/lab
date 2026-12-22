import { REPORT_SECTION_ENTER } from "../../animations"
import { useReport } from "../../context"
import Icon from "../Icon"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, type ReactNode } from "react"

type PageHeadProps = {
  /** 頁碼 */
  no: string
  title: string
  /** 標題下的導言 */
  lede: string
}

/** 頁首：頁碼 → 標題 → 導言 */
export const PageHead = memo(({ no, title, lede }: PageHeadProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <motion.header className="report-head" {...REPORT_SECTION_ENTER}>
      <span className="report-headNo">{no}</span>
      <h1 className="report-headTitle">{t(title)}</h1>
      <p className="report-headLede">{t(lede)}</p>
    </motion.header>
  )
})

type SectionProps = {
  /** 小節名稱，不給就沒有標題列 */
  title?: string
  /** 標題前的圖示 */
  icon?: string
  /** 右邊的旁註欄，不給正文就佔滿 */
  rail?: ReactNode
  /** 正文要佔滿寬度（寬表），旁註改排在正文下面 */
  isRailBelow?: boolean
  children: ReactNode
}

/** 一個小節：標題 → 正文，旁註欄在右邊或下面 */
const Section = memo(
  ({ title, icon, rail, isRailBelow, children }: SectionProps) => {
    /** 換成目前顯示的文字 */
    const { t } = useReport()

    return (
      <motion.section
        className={clsx(
          "report-section",
          rail && !isRailBelow && "report-section--rail",
        )}
        {...REPORT_SECTION_ENTER}
      >
        {title && (
          <h2 className="report-sectionTitle">
            {icon && <Icon name={icon} />}
            {t(title)}
          </h2>
        )}
        <div className="report-sectionBody">{children}</div>
        {rail && (
          <aside
            className={clsx("report-rail", isRailBelow && "report-rail--below")}
          >
            {rail}
          </aside>
        )}
      </motion.section>
    )
  },
)

export default Section
