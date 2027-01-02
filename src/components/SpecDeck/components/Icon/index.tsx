import { SPEC_DECK_ICONS, type SpecDeckIconName } from "../../icons"
import { memo } from "react"

type IconProps = {
  name: SpecDeckIconName
  className?: string
}

/** 線條圖示：顏色跟著文字 */
const Icon = memo(({ name, className }: IconProps) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={SPEC_DECK_ICONS[name]} />
  </svg>
))

Icon.displayName = "Icon"

export default Icon
