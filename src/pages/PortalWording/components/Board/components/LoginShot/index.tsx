import type { PortalLoginShot } from "../../../../shotTypes"
import Icon from "../../../Icon"
import Cell from "../Cell"
import styles from "./index.module.scss"
import { memo } from "react"

type LoginShotProps = {
  shot: PortalLoginShot
}

/** 登入頁：兩個頁籤 → 三個輸入框 → 登入鈕 */
const LoginShot = memo(({ shot }: LoginShotProps) => (
  <div className={styles.loginShot}>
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
      <div className="loginShot-label">
        <Cell cell={shot.label} />
      </div>
      <div className="loginShot-input">
        <Icon name="shield" />
        <Cell cell={shot.hint} />
      </div>
      <div className="loginShot-submit">Log In</div>
    </div>
  </div>
))

LoginShot.displayName = "LoginShot"

export default LoginShot
