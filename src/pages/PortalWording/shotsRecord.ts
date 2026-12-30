import type { PortalFormRow, PortalShotPlan } from "./shotTypes"

/** 表格與表單最後一欄的欄名，每一頁共用同一個字 */
const ACTION = { now: "Action", after: "Manage", fileNo: "15.2" }
/** 充值與提現的表單前面都是同樣七列，畫在 11.3 */
const VERIFY_ROW: PortalFormRow = { see: "會員資料與實名認證的七列[[11.3]]" }

/** 每一節怎麼畫：三張交易記錄、充值、提現與實名驗證 */
// prettier-ignore
export const PORTAL_SHOTS_RECORD: Record<string, PortalShotPlan> = {
  "10.1": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Order date", value: "2026-12-01 20:14" },
          { name: 1, value: "player001" },
          { name: 3, value: "TH2026120100" },
          { name: "Transaction Type", value: "Deposit" },
          { name: "Transaction Amount", value: "1,000.00" },
          { name: 2, value: "2,450.00" },
          { name: "Remarks", value: "-" },
        ],
      },
    ],
  },
  "10.2": {
    strips: [
      { place: "篩選", cells: [{ now: "Order Number", after: "Order No.", fileNo: "16.3" }, 6] },
      { place: "列表上方的總計", cells: [7, 8] },
    ],
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Username", value: "player001" },
          { name: 5, value: "ST2026120100" },
          { name: 1, value: "2026-12-01 20:14" },
          { name: 2, value: "Station A" },
          { name: 3, value: "Station B" },
          { name: "Transaction Amount", value: "500.00" },
          { name: "Status", value: "Success" },
          { name: "Date Processed", value: "2026-12-01 20:15" },
          { name: 4, value: "-" },
        ],
      },
    ],
  },
  "10.3": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Transaction Time", value: "2026-12-01 20:14" },
          { name: 1, value: "CB2026120100" },
          { name: "Transaction Type", value: "Member Top Up" },
          { name: "Username", value: "player001" },
          { name: 2, value: "2,350.00" },
          { name: 3, value: "100.00" },
          { name: 4, value: "2,450.00" },
          { name: "Remarks", value: "-" },
        ],
      },
    ],
  },
  "11.1": {
    strips: [
      { place: "頁籤", cells: [1, 2] },
      { place: "列表上方的總計", cells: [5, 6, 7] },
    ],
    shots: [
      {
        kind: "page",
        columns: [
          { name: 3, value: "2026-12-01 20:14" },
          { name: "Username", value: "player001" },
          { name: { now: "Order No", after: "Order No." }, value: "DP2026120100" },
          { name: 4, value: ["1,000.00", "0.00"] },
          { name: "State", value: "Success" },
          { name: "Remark", value: "-" },
        ],
      },
    ],
  },
  "11.2": {
    shots: [
      {
        kind: "form",
        title: 1,
        rows: [
          VERIFY_ROW,
          { name: 2, isRequired: true, parts: [{ type: "hint", text: "Please enter" }, { type: "sum", name: "Credit Balance", value: "1,200.50" }] },
          { name: "Remarks", parts: [{ type: "hint", text: "Please enter…" }] },
          { name: ACTION, parts: [{ type: "button", name: "Submit" }] },
        ],
      },
    ],
  },
  "11.3": {
    shots: [
      {
        kind: "form",
        name: "選手機驗證",
        rows: [
          { name: "Username", parts: [{ type: "text", text: "player001" }] },
          { name: 1, parts: [{ type: "text", text: "Juan D." }] },
          { name: "Account Status", parts: [{ type: "text", text: "Normal", tone: "ok" }] },
          { name: 2, isRequired: true, parts: [{ type: "text", text: 3, tone: "red" }] },
          { name: 4, parts: [{ type: "radio", name: 8, isOn: true }, { type: "radio", name: "ID Verification" }] },
          { name: 5, parts: [{ type: "hint", text: "Please enter" }, { type: "button", name: "Send Code" }] },
          { name: 6, parts: [{ type: "button", name: "Check" }] },
        ],
      },
      {
        kind: "form",
        name: "選證件驗證，前四列一樣",
        rows: [
          { name: 4, parts: [{ type: "radio", name: 8 }, { type: "radio", name: "ID Verification", isOn: true }] },
          { name: 7, parts: [{ type: "button", name: "View" }] },
          { name: "Verification Result", parts: [{ type: "button", name: "Verification passed" }] },
        ],
      },
    ],
  },
  "11.4": {
    strips: [
      { place: "頁籤", cells: [1] },
      { place: "篩選", cells: [2] },
      { place: "列表上方的總計", cells: [10] },
    ],
    shots: [
      {
        kind: "page",
        columns: [
          { name: 3, value: ["2026-12-01", "20:14"] },
          { name: 4, value: "WD2026120100" },
          { name: "Status", value: "Success" },
          { name: 5, value: ["Member full name：", "player001"] },
          { name: 6, value: "950.00" },
          { name: 7, value: "1,000.00" },
          { name: 8, value: "Outlets Reserve" },
          { name: 9, value: "-" },
          { name: "Withdrawal Remarks", value: "-" },
          { name: ACTION, value: "View" },
        ],
      },
    ],
  },
  "11.5": {
    shots: [
      {
        kind: "form",
        title: 1,
        rows: [
          VERIFY_ROW,
          { name: 2, isRequired: true, parts: [{ type: "hint", text: "Please enter" }, { type: "sum", name: 3, value: "2,450.00" }] },
          { name: 4, parts: [{ type: "text", text: "-500.00", tone: "red" }, { type: "text", text: "(View details)", tone: "link" }] },
          { name: "Remarks", parts: [{ type: "hint", text: "Please enter…" }] },
          { name: ACTION, parts: [{ type: "button", name: "Submit" }] },
        ],
      },
    ],
  },
  "11.6": {
    shots: [
      {
        kind: "form",
        rows: [
          { see: "會員資料與實名認證的六列[[11.3]]，這一頁沒有驗證方式" },
          { name: 2, parts: [{ type: "button", name: 1 }] },
        ],
      },
    ],
  },
}
