import { REPORT_ICONS } from "../../constants"
import clsx from "clsx"
import { memo } from "react"

type IconProps = {
  /** 圖示名稱，沒有這個名稱就畫文件 */
  name: string
  className?: string
}

/** 線條圖示 */
const Icon = memo(({ name, className }: IconProps) => (
  <svg
    className={clsx("report-icon", className)}
    viewBox="0 0 24 24"
    aria-hidden
    dangerouslySetInnerHTML={{
      __html: REPORT_ICONS[name] ?? REPORT_ICONS.doc,
    }}
  />
))

export default Icon
