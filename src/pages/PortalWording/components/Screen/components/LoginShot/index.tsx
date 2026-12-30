import type { PortalCell } from "../../../../shotTypes"
import Icon from "../Icon"
import Word from "../Word"
import styles from "./index.module.scss"
import type { ReactNode } from "react"
import { memo } from "react"

type LoginShotProps = {
  /** Google 驗證碼欄位上面的標籤 */
  label: PortalCell
  /** Google 驗證碼欄位的提示文字 */
  hint: PortalCell
  /** 右上角的語言下拉 */
  lang?: ReactNode
}

/** 登入頁：右上角語言 → 兩個頁籤 → 三個輸入框 → 登入鈕 */
const LoginShot = memo(({ label, hint, lang }: LoginShotProps) => (
  <div className={styles.loginShot}>
    {lang && <div className="loginShot-lang">{lang}</div>}

    <div className="loginShot-card">
      <div className="loginShot-tabs">
        <b>Account Login</b>
        <span>Mobile Number Login</span>
      </div>
      <div className="loginShot-input">
        <Icon name="user" />
        Username
      </div>
      <div className="loginShot-input">
        <Icon name="lock" />
        Password
      </div>

      {/* Google 驗證碼：標籤 → 輸入框 */}
      {label && (
        <div className="loginShot-label">
          <Word cell={label} />
        </div>
      )}
      <div className="loginShot-input">
        <Icon name="shield" />
        <Word cell={hint} />
      </div>
      <div className="loginShot-submit">Log In</div>
    </div>
  </div>
))

export default LoginShot
