import { PORTAL_SAME as SAME } from "./shotSame"
import type {
  PortalFormRow,
  PortalScreenFilter,
  PortalShotPlan,
  PortalStrip,
} from "./shotTypes"

/** 表格與表單最後一欄的欄名，每一頁共用同一個字 */
const ACTION = { now: "Action", after: "Manage", fileNo: "15.2" }
/** 充值與提現的表單前面同樣七列，字都從第 2 個排到第 9 個 */
// prettier-ignore
const VERIFY_ROWS: PortalFormRow[] = [
  { name: "Username", parts: [{ type: "text", text: "player001" }] },
  { name: 2, parts: [{ type: "text", text: "Juan D." }] },
  { name: 3, parts: [{ type: "text", text: { of: 3, now: "Deactivate" }, tone: "red" }, { type: "text", text: "(View details)", tone: "link" }] },
  { name: 4, isRequired: true, parts: [{ type: "text", text: { of: 4, now: "Not vertified" }, tone: "red" }, { type: "text", text: "Go to verification", tone: "link" }] },
  { name: 7, parts: [{ type: "radio", name: 8, isOn: true }, { type: "radio", name: "ID Verification" }] },
  { name: 5, parts: [{ type: "hint", text: "Please enter" }, { type: "button", name: "Send Code" }] },
  { name: 6, parts: [{ type: "button", name: "Check" }] },
]
/** 驗證方式選另一種時才出現的那一列 */
const ID_STRIP: PortalStrip = { place: "選 ID Verification 時", cells: [9] }
/** 日期區間，預設是今天 */
const TODAY: PortalScreenFilter = { dates: ["2026-12-1", "2026-12-1"] }
/** 充值記錄與提現記錄的帳號篩選 */
const ACCOUNT: PortalScreenFilter = {
  icon: "user",
  name: "Username",
  hint: "Please Enter Account",
}

/** 每一節怎麼畫：三張交易記錄、充值、提現與實名驗證 */
// prettier-ignore
export const PORTAL_SHOTS_RECORD: Record<string, PortalShotPlan> = {
  "10.1": {
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "swap", name: "Transaction Type", hint: "All Transactions Types", isSelect: true },
          TODAY,
          { icon: "book", name: 3 },
          { dates: ["Min amount", "Max amount"] },
          { button: "Search" },
          { button: "Export" },
        ],
        columns: [
          { name: "Order date", values: ["2026-12-01 20:14:05", "2026-12-01 19:40:51"] },
          { name: 1, values: ["player001", "player002"] },
          { name: 3, values: ["TH2026120100", "TH2026120099"] },
          { name: "Transaction Type", values: ["Deposit", "Withdrawal"] },
          { name: "Transaction Amount", values: ["1000", "-500"] },
          { name: 2, values: ["2450", "1200"] },
          { name: "Remarks", values: ["", ""] },
        ],
      },
    ],
  },
  "10.2": {
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "swap", name: 2, isSelect: true },
          { icon: "swap", name: 3, isSelect: true },
          { icon: "info", name: "Status", hint: "Status", isSelect: true },
          { icon: "user", name: "Account", hint: "Account" },
          { icon: "book", name: { now: "Order Number", after: "Order No.", fileNo: "16.3" } },
          { dates: ["2026-11-30", "2026-12-1"] },
          { icon: "users", name: "Upline", hint: "Upline" },
          { check: 6 },
          { button: "Search" },
        ],
        totals: [{ name: 7, value: "0.00(PHP)" }, { button: 8 }],
        columns: [
          { name: "Username", values: ["player001", "player002", "player003"] },
          { name: 5, values: ["ST2026120100", "ST2026120099", "ST2026120098"] },
          { name: 1, values: ["2026-12-01 20:14:05", "2026-12-01 19:40:51", "2026-12-01 18:02:33"] },
          { name: 2, values: ["Station A", "Station C", "Station A"] },
          { name: 3, values: ["Station B", "Station A", "Station C"] },
          { name: "Transaction Amount", values: [["500.00 (PHP)", "500.00 (PHP)"], SAME, SAME] },
          { name: "Status", values: ["Success", "In progress", "Fail"] },
          { name: "Date Processed", values: ["2026-12-01 20:15:10", "", ""] },
          { name: 4, values: ["", "", ""] },
        ],
      },
    ],
  },
  "10.3": {
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "swap", name: "Transaction Type", hint: "All Transactions Types", isSelect: true },
          TODAY,
          { icon: "coin", name: 3 },
          { icon: "user", name: "Username", hint: "Username" },
          { button: "Search" },
          { button: "Export" },
        ],
        columns: [
          { name: "Transaction Time", values: ["2026-12-01 20:14:05", "2026-12-01 19:40:51"] },
          { name: 1, values: ["CB2026120100", "CB2026120099"] },
          { name: "Transaction Type", values: ["Member top up", "Member cash out"] },
          { name: "Username", values: ["player001", "player002"] },
          { name: 2, values: ["2,350.00", "2,450.00"] },
          { name: 3, values: ["100.00", "100.00"] },
          { name: 4, values: ["2,450.00", "2,350.00"] },
          { name: "Remarks", values: ["-", "-"] },
        ],
      },
    ],
  },
  "11.1": {
    shots: [
      {
        kind: "screen",
        filters: [ACCOUNT, { dates: ["2026-12-1", "2026-12-28"] }, { button: "Search" }, { button: "Export" }],
        tabs: [{ name: 1, isOn: true }, { name: 2 }],
        totals: [{ name: 6, value: "12" }, { name: 7, value: "100.00" }, { name: 8, value: "12,000.00" }],
        columns: [
          { name: 3, values: ["2026-12-01 20:14:05", "2026-12-01 19:40:51", "2026-12-01 18:02:33", "2026-12-01 17:20:08"] },
          { name: "Username", values: ["player001", "player002", "player003", "player004"] },
          { name: 4, values: ["DP2026120100", "DP2026120099", "DP2026120098", "DP2026120097"] },
          { name: 5, values: [{ text: "1,000.00", look: "down" }, SAME, SAME, SAME] },
          { name: 5, isSecond: true, values: ["10.00", SAME, SAME, SAME] },
          { name: "State", values: [{ text: "Top up successfully", look: "green" }, { text: "Not accepted", look: "gray" }, { text: "Recharging", look: "blue" }, { text: "Recharge failed", look: "red" }] },
          { name: 9, values: ["-", "-", "-", "-"] },
        ],
      },
    ],
  },
  "11.2": {
    strips: [ID_STRIP],
    shots: [
      {
        kind: "form",
        title: 1,
        rows: [
          ...VERIFY_ROWS,
          { name: 10, isRequired: true, parts: [{ type: "hint", text: "Please enter" }, { type: "sum", name: "Credit Balance", value: "10,000.00" }] },
          { name: "Remarks", parts: [{ type: "hint", text: "Please enter…" }] },
          { name: ACTION, parts: [{ type: "button", name: "Submit" }] },
        ],
      },
      {
        kind: "dialog",
        name: "按 Submit 開的確認彈窗",
        title: 11,
        rows: [
          { type: "text", text: 12 },
          { type: "amount", name: 10, value: "1,000.00" },
        ],
      },
    ],
  },
  "11.3": {
    shots: [
      {
        kind: "screen",
        filters: [ACCOUNT, { icon: "info", name: 2, hint: "All Status", isSelect: true }, TODAY, { button: "Search" }, { button: "Export" }],
        tabs: [{ name: 1, isOn: true }, { name: "Withdraw" }],
        totals: [{ name: 10, value: "5,000.00" }],
        columns: [
          { name: 3, values: ["2026-12-01 20:14:05", "2026-12-01 19:40:51", "2026-12-01 18:02:33", "2026-12-01 17:20:08"] },
          { name: 4, values: ["WD261201", "WD261202", "WD261203", "WD261204"] },
          { name: "Status", values: [{ text: "Pending Payment", look: "yellow" }, { text: "Processing", look: "blue" }, { text: "Payment successful", look: "green" }, { text: "Payment failed", look: "red" }] },
          { name: 5, values: [["Member full name：", "player001"], SAME, SAME, SAME] },
          { name: 6, values: [{ text: "950.00", look: "down" }, SAME, SAME, SAME] },
          { name: 7, values: [{ text: "1,000.00", look: "down" }, SAME, SAME, SAME] },
          { name: 8, values: [["Outlets Reserve", "Appointment：2026-12-01", "Outlet appointment：Station A"], SAME, SAME, SAME] },
          { name: 9, values: ["-", "-", "-", "-"] },
          { name: "Withdrawal Remarks", values: ["-", "-", "-", "-"] },
          { name: ACTION, values: [[{ text: "Withdrawal", look: "button" }, { text: "Reject", look: "buttonRed" }], { text: "Unlock", look: "buttonLine" }, "", ""] },
        ],
      },
      {
        kind: "dialog",
        name: "按 Withdrawal 開的出款彈窗",
        title: "3rd Party Payment",
        rows: [
          { type: "box", name: { now: "Account Info", after: "Account" }, rows: [{ name: "Member full name", value: "player001" }, { name: { now: "Real Name", after: "Full Name" }, value: "Ana R." }, { name: { now: "Valid bet amount", after: "Valid Bet Amount" }, tail: "(Last 7 days)", value: "3,200.00" }, { name: "Currency", value: "PHP" }, { name: "Balance", value: "2,450.00" }] },
          { type: "box", name: { now: "Withdrawal amount", after: "Withdrawal Amount" }, rows: [{ name: { now: "Withdrawal amount", after: "Requested Amount" }, value: "1,000.00" }, { name: "Fee", value: "50.00" }, { name: 6, value: "950.00" }] },
          { type: "box", name: "Payment channel", rows: [{ name: "Appointment", value: "2026-12-01 10:00" }, { name: "Outlet appointment", value: "Station A" }] },
          { type: "input", icon: "pen", name: { now: "Note", after: "Remarks" }, hint: "Please enter…" },
        ],
      },
    ],
  },
  "11.4": {
    strips: [ID_STRIP, { place: "Turnover Requirement 按 View details 開的彈窗", cells: [12] }],
    shots: [
      {
        kind: "form",
        title: 1,
        rows: [
          ...VERIFY_ROWS,
          { name: 10, isRequired: true, parts: [{ type: "hint", text: "Please enter" }, { type: "sum", name: 11, value: "2,450.00" }] },
          { name: 12, parts: [{ type: "text", text: "-50.00", tone: "red" }, { type: "text", text: "(View details)", tone: "link" }] },
          { name: "Remarks", parts: [{ type: "hint", text: "Please enter…" }] },
          { name: ACTION, parts: [{ type: "button", name: "Submit" }] },
        ],
      },
      {
        kind: "dialog",
        name: "按 Submit 開的確認彈窗",
        title: 14,
        rows: [
          { type: "text", text: 15 },
          { type: "amount", name: { now: "Withdraw amount", after: "Requested Amount" }, value: "1,000.00" },
          { type: "amount", name: 12, value: "50.00" },
          { type: "amount", name: 13, value: "950.00" },
        ],
      },
    ],
  },
  "11.5": {
    strips: [{ place: "手機驗證過後的表單", cells: [{ now: "Remark", after: "Remarks" }] }],
    shots: [
      {
        kind: "form",
        rows: [
          { name: "Username", parts: [{ type: "text", text: "player001" }] },
          { name: 1, parts: [{ type: "text", text: "Juan D." }] },
          { name: 2, parts: [{ type: "text", text: { of: 2, now: "Deactivate" }, tone: "red" }] },
          { name: 3, parts: [{ type: "text", text: { of: 3, now: "Not vertified" }, tone: "red" }] },
          { name: 4, parts: [{ type: "hint", text: "Please enter" }, { type: "button", name: "Send Code" }] },
          { name: 5, parts: [{ type: "button", name: "Check" }] },
          { name: 7, parts: [{ type: "button", name: 6 }] },
        ],
      },
    ],
  },
}
