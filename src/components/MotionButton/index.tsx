import { motion } from "framer-motion"
import type { TargetAndTransition } from "framer-motion"
import { memo } from "react"
import type { CSSProperties, FC, MouseEvent, ReactNode } from "react"

type MotionButtonProps = {
  /** 子元素 */
  children?: ReactNode
  /** 自定義 className */
  className?: string
  /** 自定義 inline style */
  style?: CSSProperties
  /** 是否禁用 */
  disabled?: boolean
  /** PC hover 效果 */
  whileHover?: TargetAndTransition
  /** 按壓效果覆蓋（默認 y 下壓；受裁切容器內改傳向內縮） */
  whileTap?: TargetAndTransition
  /** 點擊事件 */
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void
}

/** 帶按壓動畫的按鈕 */
const MotionButton: FC<MotionButtonProps> = memo(
  ({ children, className, style, disabled, whileHover, whileTap, onClick }) => {
    return (
      <motion.button
        type="button"
        className={className}
        style={style}
        disabled={disabled}
        onClick={onClick}
        whileTap={disabled ? undefined : (whileTap ?? { y: 2 })}
        whileHover={disabled ? undefined : whileHover}
        transition={{ duration: 0.1 }}
      >
        {children}
      </motion.button>
    )
  },
)

export default MotionButton
