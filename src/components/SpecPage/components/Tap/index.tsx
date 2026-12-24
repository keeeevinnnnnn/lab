import { SPEC_TAP_MS } from "../../constants"
import { useSpec } from "../../context"
import styles from "./index.module.scss"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { useState, type ReactNode } from "react"

type TapProps = {
  /**
   * 按了去哪一張畫面：
   * 情境 → 可以點過去
   * null → 原文沒寫去哪，標出來但不能點
   * 不給 → 跟沒包一樣
   */
  to?: string | null
  /** 這顆鈕上的字，記成「按了哪一顆」 */
  label: string
  className?: string
  children: ReactNode
}

/**
 * 示意畫面上的一顆鈕。
 * 用在每一頁的示意畫面：把原本的 span 換成它，再給 to
 */
const Tap = ({ to, label, className, children }: TapProps) => {
  /** 換畫面 */
  const { onPick } = useSpec()
  /** 正按著，還沒換畫面 */
  const [isPressed, setIsPressed] = useState(false)

  // 按下的樣子停一下 → 換畫面
  useTimeout(
    () => {
      setIsPressed(false)
      if (to) onPick(to, { tap: label })
    },
    isPressed ? SPEC_TAP_MS : undefined,
  )

  /** 按下去 */
  const handleClick = useMemoizedFn(() => {
    if (to) setIsPressed(true)
  })

  if (to === undefined) return <span className={className}>{children}</span>

  return (
    <span
      className={clsx(
        className,
        styles.specTap,
        to === null && styles.none,
        isPressed && styles.pressed,
      )}
      title={to === null ? "原文沒寫按了去哪" : undefined}
      onClick={handleClick}
    >
      {children}
    </span>
  )
}

export default Tap
