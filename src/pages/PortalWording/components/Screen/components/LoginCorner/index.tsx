import styles from "./index.module.scss"
import type { ReactNode } from "react"
import { memo } from "react"

type LoginCornerProps = {
  /** 右上角的語言下拉 */
  children: ReactNode
}

/** 登入頁的上緣：右上角語言下拉 → 卡片的兩個頁籤 */
const LoginCorner = memo(({ children }: LoginCornerProps) => (
  <div className={styles.loginCorner}>
    <div className="loginCorner-lang">{children}</div>
    <div className="loginCorner-tabs">
      <b>Account Login</b>
      <span>Mobile Number Login</span>
    </div>
  </div>
))

export default LoginCorner
