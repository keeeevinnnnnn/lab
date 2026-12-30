import type { PortalFormShot, PortalShotPlan } from "./shotTypes"

/** 表單的一列 */
type FormRow = PortalFormShot["rows"][number]

/** 表格與表單最後一欄的欄名，每一頁共用同一個字 */
const ACTION = { now: "Action", after: "Manage" }

/** 三頁共用的實名認證欄位，字在 11.3 那一塊 */
// prettier-ignore
const VERIFY_ROWS: FormRow[] = [
  { name: "Username", parts: [{ type: "text", text: "player001" }] },
  { name: { now: "Real Name", after: "Full Name" }, parts: [{ type: "text", text: "Juan D." }] },
  { name: "Account Status", parts: [{ type: "text", text: "Normal", tone: "ok" }] },
  { name: { now: "Verification Identity Status", after: "KYC Status" }, isRequired: true, parts: [{ type: "text", text: { now: "Not vertified", after: "Not Verified" }, tone: "red" }] },
  { name: { now: "Select verification method", after: "Verification Method" }, parts: [{ type: "radio", name: { now: "Mobile phone verification", after: "Mobile OTP" }, isOn: true }, { type: "radio", name: "ID Verification" }] },
  { name: { now: "Mobile Verification Code", after: "Mobile OTP" }, parts: [{ type: "hint", text: "Please enter" }, { type: "button", name: "Send Code" }] },
  { name: { now: "Verification code check", after: "Verify Code" }, parts: [{ type: "button", name: "Check" }] },
]

/** 每一塊怎麼畫：三張交易記錄、充值、提現與實名驗證 */
// prettier-ignore
export const PORTAL_SHOTS_RECORD: Record<string, PortalShotPlan> = {
  "10.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "select", name: "Transaction Type", hint: "Transaction Type" },
          { type: "date" },
          { type: "input", name: 3, hint: 3 },
          { type: "box", hint: "Min amount" },
          { type: "box", hint: "Max amount" },
          { type: "button", name: "Search" },
          { type: "button", name: "Export" },
        ],
        columns: [
          { name: "Order date", values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
          { name: 1, values: ["player001", "player002"] },
          { name: 3, values: ["TH2026120100", "TH2026120099"] },
          { name: "Transaction Type", values: ["Deposit", "Withdrawal"] },
          { name: "Transaction Amount", values: ["1,000.00", "-200.00"] },
          { name: 2, values: ["2,450.00", "1,450.00"] },
          { name: "Remarks", values: ["-", "-"] },
        ],
      },
    ],
  },
  "10.2": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "select", name: 2, hint: 2 },
          { type: "select", name: 3, hint: 3 },
          { type: "select", name: "Status", hint: "Status" },
          { type: "input", name: "Account", hint: "Account" },
          { type: "input", name: { now: "Order Number", after: "Order No." }, hint: { now: "Order Number", after: "Order No." } },
          { type: "date" },
          { type: "input", name: "Upline", hint: "Upline" },
          { type: "check", name: 6 },
          { type: "button", name: "Search" },
        ],
        stats: [{ name: 7, value: "800.00", button: 8 }],
        columns: [
          { name: "Username", values: ["player001", "player002"] },
          { name: 5, values: ["ST2026120100", "ST2026120099"] },
          { name: 1, values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
          { name: 2, values: ["Station A", "Station C"] },
          { name: 3, values: ["Station B", "Station A"] },
          { name: "Transaction Amount", values: ["500.00", "300.00"] },
          { name: "Status", values: ["Success", "In progress"] },
          { name: "Date Processed", values: ["2026-12-01 20:15", "-"] },
          { name: 4, values: ["-", "-"] },
        ],
      },
    ],
  },
  "10.3": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "select", name: "Transaction Type", hint: "All transactions types" },
          { type: "date" },
          { type: "input", name: 3, hint: 3 },
          { type: "input", name: "Username", hint: "Username" },
          { type: "button", name: "Search" },
          { type: "button", name: "Export" },
        ],
        columns: [
          { name: "Transaction Time", values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
          { name: 1, values: ["CB2026120100", "CB2026120099"] },
          { name: "Transaction Type", values: ["Member Top Up", "Member Cash Out"] },
          { name: "Username", values: ["player001", "player002"] },
          { name: 2, values: ["2,350.00", "2,550.00"] },
          { name: 3, values: ["100.00", "-200.00"] },
          { name: 4, values: ["2,450.00", "2,350.00"] },
          { name: "Remarks", values: ["-", "-"] },
        ],
      },
    ],
  },
  "11.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "input", name: "Username", hint: "Please enter account" },
          { type: "date" },
          { type: "button", name: "Search" },
          { type: "button", name: "Export" },
        ],
        tabs: { names: [1, 2], active: 0 },
        stats: [
          { name: 5, value: "36" },
          { name: 6, value: "120.00" },
          { name: 7, value: "42,000.00" },
        ],
        columns: [
          { name: 3, values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
          { name: "Username", values: ["player001", "player002"] },
          { name: { now: "Order No", after: "Order No." }, values: ["DP2026120100", "DP2026120099"] },
          { name: 4, values: [{ now: "1,000.00/0.00", after: "1,000.00\n0.00" }, { now: "500.00/0.00", after: "500.00\n0.00" }] },
          { name: "State", values: ["Success", "Not accepted"], tone: ["good", "gray"] },
          { name: "Remark", values: ["-", "-"] },
        ],
      },
    ],
  },
  "11.2": {
    shots: [
      {
        kind: "form",
        name: "電腦版表單",
        title: 1,
        rows: [
          ...VERIFY_ROWS,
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
        name: "選證件驗證",
        rows: [
          { name: 4, parts: [{ type: "radio", name: 8 }, { type: "radio", name: "ID Verification", isOn: true }] },
          { name: 7, parts: [{ type: "button", name: "View" }] },
          { name: "Verification Result", parts: [{ type: "button", name: "Verification passed" }] },
        ],
      },
    ],
  },
  "11.4": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "input", name: "Username", hint: "Please enter account" },
          { type: "select", name: 2, hint: "All Status" },
          { type: "date" },
          { type: "button", name: "Search" },
          { type: "button", name: "Export" },
        ],
        tabs: { names: [1], active: 0 },
        stats: [{ name: 10, value: "21,300.00" }],
        columns: [
          { name: 3, values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
          { name: 4, values: ["WD2026120100", "WD2026120099"] },
          { name: "Status", values: ["Success", "Pending"], tone: ["good", "gray"] },
          { name: 5, values: ["Member full name：player001", "Member full name：player002"] },
          { name: 6, values: ["950.00", "500.00"], tone: "red" },
          { name: 7, values: ["1,000.00", "500.00"], tone: "red" },
          { name: 8, values: [["Outlets Reserve", "Appointment：2026-12-02", "Outlet appointment：Station A"], ["Outlets Reserve", "Appointment：2026-12-03", "Outlet appointment：Station B"]], tone: "lines" },
          { name: 9, values: ["-", "-"] },
          { name: "Withdrawal Remarks", values: ["-", "-"] },
          { name: ACTION, values: ["-", "View"], tone: "link" },
        ],
      },
    ],
  },
  "11.5": {
    shots: [
      {
        kind: "form",
        name: "電腦版表單",
        title: 1,
        rows: [
          ...VERIFY_ROWS,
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
        name: "電腦版表單",
        rows: [
          { name: "Username", parts: [{ type: "text", text: "player001" }] },
          { name: { now: "Real Name", after: "Full Name" }, parts: [{ type: "text", text: "Juan D." }] },
          { name: "Account Status", parts: [{ type: "text", text: "Normal", tone: "ok" }] },
          { name: { now: "Verification Identity Status", after: "KYC Status" }, parts: [{ type: "text", text: { now: "Not vertified", after: "Not Verified" }, tone: "red" }] },
          { name: { now: "Mobile Verification Code", after: "Mobile OTP" }, parts: [{ type: "hint", text: "Please enter" }, { type: "button", name: "Send Code" }] },
          { name: { now: "Verification code check", after: "Verify Code" }, parts: [{ type: "button", name: "Check" }] },
          { name: 2, parts: [{ type: "button", name: 1 }] },
        ],
      },
    ],
  },
}
