import type { PortalIconName } from "../../../../shotIcons"
import { PORTAL_ICONS } from "../../../../shotIcons"
import { memo } from "react"

type IconProps = {
  name: PortalIconName
  className?: string
}

/** 線條圖示：大小跟著字級，顏色跟著文字 */
const Icon = memo(({ name, className }: IconProps) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={PORTAL_ICONS[name]} />
  </svg>
))

export default Icon
