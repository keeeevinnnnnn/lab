import {
  WEEKLY_PASS_ADMIN_ROWS,
  WEEKLY_PASS_ADMIN_STEP,
  WEEKLY_PASS_ADMIN_STEPS,
  WEEKLY_PASS_ADMIN_SUMMARY,
  WEEKLY_PASS_LEVELS,
  WEEKLY_PASS_MESSAGE_FIELDS,
  WEEKLY_PASS_OPEN_LEVEL_COUNT,
  revealWeeklyPassParts,
} from "../../constants"
import type { WeeklyPassAdmin, WeeklyPassAdminPart } from "../../types"
import styles from "./index.module.scss"
import clsx from "clsx"
import { useEffect, useRef } from "react"

type AdminProps = {
  /** 後台的哪一張畫面 */
  admin: WeeklyPassAdmin
  /** 步驟 4 正在講的那一塊 */
  focus?: WeeklyPassAdminPart
}

/** 管理後台示意：活動配置的步驟 3、4、6，與消息推送的新增設定 */
const Admin = ({ admin, focus }: AdminProps) => {
  /** 整張後台畫面 */
  const rootRef = useRef<HTMLDivElement>(null)

  // 正在講的那一塊不在畫面裡 → 捲進來
  useEffect(() => {
    const parts = rootRef.current?.querySelectorAll(".admin-part--on")
    if (parts) revealWeeklyPassParts([...parts])
  }, [admin, focus])

  /** 這一塊要不要標出來 */
  const mark = (...parts: WeeklyPassAdminPart[]) =>
    clsx("admin-part", focus && parts.includes(focus) && "admin-part--on")

  /** 勾了套用至其他等級 */
  const isApplied = admin === "step4Apply"
  /** 扣除金額大於充值要求 */
  const isError = admin === "step4Error"
  /** 步驟 4 的三種畫面 */
  const isStep4 = admin === "step4" || isApplied || isError
  /** 正在看的等級頁籤：套用後看 VIP1 */
  const activeLevel = isApplied ? 1 : 0
  /** 七日大獎輸入框的樣式：套用後灰掉 */
  const grandInput = clsx("admin-input", isApplied && "admin-input--off")

  // 消息推送：新增設定彈窗
  if (admin === "message")
    return (
      <div className={styles.admin}>
        <div className="admin-crumb">
          公告管理 › 消息推送 › 活動消息 › 新增設定
        </div>
        <div className="admin-modal">
          <div className="admin-modalHead">新增設定</div>
          {WEEKLY_PASS_MESSAGE_FIELDS.map((field) => (
            <div
              key={field.label}
              className={clsx("admin-row", field.isNew && "admin-row--new")}
            >
              <span className="admin-label">
                {field.isRequired && <em>*</em>}
                {field.label}
              </span>
              <div className="admin-field">
                <span className="admin-input admin-input--wide">
                  {field.value}
                </span>
                {field.hint && <small>{field.hint}</small>}
              </div>
              {field.isNew && <i className="admin-tag">新增選項</i>}
            </div>
          ))}
          <div className="admin-modalFoot">
            <span className="admin-btn">取消</span>
            <span className="admin-btn admin-btn--main">確定</span>
          </div>
        </div>
      </div>
    )

  return (
    <div ref={rootRef} className={styles.admin}>
      {/* 步驟列 */}
      <div className="admin-head">
        <div className="admin-steps">
          {WEEKLY_PASS_ADMIN_STEPS.map((step, index) => (
            <span
              key={step}
              className={clsx(
                "admin-step",
                index === WEEKLY_PASS_ADMIN_STEP[admin] && "admin-step--active",
              )}
            >
              {step}
            </span>
          ))}
        </div>
        <span className="admin-btn">上一步</span>
        <span className="admin-btn admin-btn--main">下一步</span>
      </div>

      {/* 步驟 3：會員等級 */}
      {admin === "step3" && (
        <div className="admin-body">
          <div className="admin-row">
            <span className="admin-label">參與對象</span>
            <span className="admin-radio admin-radio--on">全部會員</span>
            <span className="admin-radio">指定名單</span>
          </div>
          <div className="admin-row admin-row--new admin-row--top">
            <span className="admin-label">
              <em>*</em>會員等級
            </span>
            <div className="admin-field">
              <span className="admin-input admin-input--wide">全選 ▾</span>
              <div className="admin-menu">
                <span className="admin-check admin-check--on">全選</span>
                {WEEKLY_PASS_LEVELS.map((level, index) => (
                  <span
                    key={level}
                    className={clsx(
                      "admin-check",
                      index < WEEKLY_PASS_OPEN_LEVEL_COUNT
                        ? "admin-check--on"
                        : "admin-check--off",
                    )}
                  >
                    {level}
                  </span>
                ))}
              </div>
              <small>VIP 特權開關沒開的等級反灰、不能選</small>
            </div>
            <i className="admin-tag">調整</i>
          </div>
        </div>
      )}

      {/* 步驟 4：VIP 等級配置 → 獎勵配置 → 七日大獎 → 通用設置 */}
      {isStep4 && (
        <div className="admin-body">
          <div className="admin-notice">
            注意：修改後立即生效，僅影響後續新購買，已購買的獎勵不受影響。
          </div>

          <div className="admin-title">VIP 等級配置</div>
          <div className={clsx("admin-frame", mark("level"))}>
            <i className="admin-tag">新增</i>
            <span
              className={clsx("admin-check", isApplied && "admin-check--on")}
            >
              套用至其他等級（勾選後其餘 VIP 等級套用 VIP0 配置、不可再編輯）
            </span>
            <div className={clsx("admin-tabs", mark("tabs"))}>
              {WEEKLY_PASS_LEVELS.map((level, index) => (
                <span
                  key={level}
                  className={clsx(
                    "admin-tab",
                    index === activeLevel && "admin-tab--active",
                  )}
                >
                  {level}
                </span>
              ))}
            </div>
            <div className={clsx("admin-pair", mark("pair"))}>
              <div className={clsx("admin-field", mark("deposit"))}>
                <span className="admin-label">
                  <em>*</em>充值要求（PHP）
                </span>
                <span
                  className={clsx(
                    "admin-input admin-input--wide",
                    isApplied && "admin-input--off",
                  )}
                >
                  500
                </span>
              </div>
              <div className={clsx("admin-field", mark("deduct"))}>
                <span className="admin-label">
                  <em>*</em>成功後扣除金額（PHP）
                </span>
                <span
                  className={clsx(
                    "admin-input admin-input--wide",
                    isApplied && "admin-input--off",
                    isError && "admin-input--error",
                  )}
                >
                  {isError ? "600" : "400"}
                </span>
                {isError && (
                  <small className="admin-error">
                    『成功後扣除金額』不可大於『充值要求』
                  </small>
                )}
              </div>
            </div>
          </div>

          <div className={clsx("admin-group", mark("rewards"))}>
            <div className="admin-title">
              <em>*</em>獎勵配置
              <small>額外獎勵、獎勵條件 7 天均為必填，不可留空。</small>
            </div>
            <table
              className={clsx("admin-table", isApplied && "admin-table--off")}
            >
              <thead>
                <tr>
                  <th>簽到天數</th>
                  <th>簽到獎勵</th>
                  <th>額外獎勵</th>
                  <th>額外獎勵條件</th>
                </tr>
              </thead>
              <tbody>
                {WEEKLY_PASS_ADMIN_ROWS.map((row) => (
                  <tr key={row.day}>
                    <td>{row.day}</td>
                    <td>
                      <span className="admin-input">{row.checkin} ▾</span>
                      <span className="admin-input">{row.checkinAmount}</span>
                    </td>
                    <td>
                      <span className="admin-input">{row.task} ▾</span>
                      <span className="admin-input">{row.taskAmount}</span>
                    </td>
                    <td>
                      <span className="admin-input">{row.kind} ▾</span>≥
                      <span className="admin-input">{row.goal}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={clsx("admin-frame", mark("grand"))}>
            <i className="admin-tag">新增</i>
            <div className="admin-title admin-title--plain">
              <em>*</em>七日大獎
            </div>
            <div className="admin-pair">
              <div className={clsx("admin-field", mark("grandCheckin"))}>
                <span className="admin-label">簽到大獎</span>
                <div className="admin-inline">
                  <span className={grandInput}>彩金 ▾</span>
                  <span className={grandInput}>500</span>
                </div>
              </div>
              <div className={clsx("admin-field", mark("grandTask"))}>
                <span className="admin-label">任務大獎</span>
                <div className="admin-inline">
                  <span className={grandInput}>免費旋轉 ▾</span>
                  <span className={grandInput}>Star Free Spins</span>
                </div>
              </div>
            </div>
          </div>

          <div className="admin-title">通用設置</div>
          <div className={clsx("admin-frame", mark("remind", "common"))}>
            <i className="admin-tag">調整</i>
            <div className="admin-row admin-row--off">
              <span className="admin-label">未購買用戶購買提醒</span>
              <i className="admin-toggle" />
              <small>開啟後，前台對未購買周卡用戶持續顯示紅點</small>
            </div>
            <div className="admin-row admin-row--off">
              <span className="admin-label">已購買用戶獎勵領取提醒</span>
              <i className="admin-toggle" />
              <small>開啟後，可領取獎勵時前台顯示紅點</small>
            </div>
          </div>
          <div className="admin-row">
            <span className="admin-label">彩金所需流水倍數</span>
            <span className="admin-input">3</span>
          </div>
          <div className="admin-row">
            <span className="admin-label">審核方式</span>
            <span className="admin-radio">人工審核</span>
            <span className="admin-radio admin-radio--on">自動審核</span>
          </div>
          <div className={clsx("admin-frame", mark("claim", "common"))}>
            <i className="admin-tag">調整</i>
            <div className="admin-row">
              <span className="admin-label">簽到獎勵領取方式</span>
              <span className="admin-radio admin-radio--on">自動領取</span>
              <span className="admin-radio admin-radio--off">手動領取</span>
            </div>
            <div className="admin-row">
              <span className="admin-label">額外獎勵領取方式</span>
              <span className="admin-radio admin-radio--on">自動領取</span>
              <span className="admin-radio admin-radio--off">手動領取</span>
            </div>
          </div>
        </div>
      )}

      {/* 步驟 6：提交預覽 */}
      {admin === "step6" && (
        <div className="admin-body">
          <div className="admin-title">步驟 3 參與對象與名單</div>
          <div className="admin-row">
            <span className="admin-label">會員等級</span>
            <span>
              {WEEKLY_PASS_LEVELS.slice(0, WEEKLY_PASS_OPEN_LEVEL_COUNT).join(
                "、",
              )}
            </span>
          </div>

          <div className="admin-title">步驟 4 活動條件</div>
          <div className="admin-row">
            <span className="admin-label">彩金所需流水倍數</span>
            <span>3</span>
          </div>
          <div className="admin-row">
            <span className="admin-label">審核方式</span>
            <span>自動審核</span>
          </div>
          <div className="admin-frame">
            <i className="admin-tag">調整</i>
            <div className="admin-row">
              <span className="admin-label">簽到獎勵領取方式</span>
              <span>自動領取</span>
            </div>
            <div className="admin-row">
              <span className="admin-label">額外獎勵領取方式</span>
              <span>自動領取</span>
            </div>
            <div className="admin-row admin-row--top">
              <span className="admin-label">卡型獎勵摘要</span>
              <div className="admin-summary">
                {WEEKLY_PASS_ADMIN_SUMMARY.map((line, index) => (
                  <p key={line}>
                    {line}
                    {index < WEEKLY_PASS_ADMIN_SUMMARY.length - 1 && "，"}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Admin
