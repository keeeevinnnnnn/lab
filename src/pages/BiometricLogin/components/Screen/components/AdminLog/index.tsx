import {
  BIOMETRIC_LOGIN_LOG_HEAD,
  BIOMETRIC_LOGIN_LOG_ROWS,
} from "../../../../constants"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

/** 管理後台的操作日誌：標題 → 表格 */
const AdminLog = memo(() => (
  <div className={styles.adminLog}>
    <div className="adminLog-title">操作日誌</div>

    <table className="adminLog-table">
      <thead>
        <tr>
          {BIOMETRIC_LOGIN_LOG_HEAD.map((name) => (
            <th key={name}>{name}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {BIOMETRIC_LOGIN_LOG_ROWS.map((row) => (
          <tr key={row.time}>
            <td>{row.event}</td>
            <td>{row.time}</td>
            <td>{row.target}</td>
            <td>
              <span
                className={clsx(
                  "adminLog-tag",
                  `adminLog-tag--${row.isOk ? "ok" : "fail"}`,
                )}
              >
                {row.isOk ? "成功" : "失敗"}
              </span>
            </td>
            <td>{row.device}</td>
            <td>{row.ip}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
))

AdminLog.displayName = "AdminLog"

export default AdminLog
