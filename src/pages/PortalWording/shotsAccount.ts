import type { PortalShotPlan } from "./shotTypes"

/** 表格最後一欄的欄名，每一頁共用同一個字 */
const ACTION = { now: "Action", after: "Manage", fileNo: "15.2" }

/** 每一節怎麼畫：選單與麵包屑、登入頁、直屬代理管理、直屬會員管理、邀請碼管理、子帳號管理 */
// prettier-ignore
export const PORTAL_SHOTS_ACCOUNT: Record<string, PortalShotPlan> = {
  "2.2": {
    shots: [
      {
        kind: "menu",
        items: [
          { icon: "home", name: "Main", isActive: true },
          { icon: "users", name: "Main Agent Management" },
          { icon: "user", name: "Player Management" },
          { icon: "code", name: 1 },
          { icon: "chart", name: "Station Report" },
          { icon: "chart", name: 2 },
          { icon: "chart", name: "Player Report" },
          { icon: "chart", name: "Commission Report" },
          { icon: "book", name: 3 },
          { icon: "swap", name: 4 },
          { icon: "book", name: 5 },
          { icon: "coin", name: 6 },
          { icon: "coin", name: "Withdrawal Record" },
          { icon: "shield", name: 7 },
          { icon: "users", name: "Sub-Account Management" },
        ],
      },
    ],
  },
  "2.3": { shots: [{ kind: "rows", cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18] }] },
  "3.1": { shots: [{ kind: "login", label: 1, hint: 2 }] },
  "4.1": {
    strips: [
      { place: "搜尋欄的提示文字", cells: [1] },
      { place: "手機版明細的按鈕", cells: [10] },
    ],
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Agent", value: "agent001" },
          { name: 2, value: "128" },
          { name: 3, value: "12" },
          { name: "Status", value: "Normal" },
          { name: 4, value: "PH" },
          { name: "Currency", value: "PHP" },
          { name: 5, value: ["2026-10-02", "14:20"] },
          { name: 6, value: ["393 days ago", 7] },
          { name: 8, value: "-" },
          { name: 9, value: ["Deposit", "Change password", "Commission setting", "Status"] },
        ],
      },
    ],
  },
  "4.2": {
    shots: [
      {
        kind: "dialog",
        name: "充值彈窗",
        title: 1,
        rows: [
          { type: "account", name: 2, value: "agent001" },
          { type: "input", name: 3, hint: { now: "Please enter the deposit amount", after: "Enter amount" } },
          { type: "sum", text: "Credit Balance: 1,200.50" },
        ],
      },
      {
        kind: "dialog",
        name: "按下確定後的第二個彈窗",
        rows: [
          { type: "amount", name: 3, value: "1,000.00" },
          { type: "text", text: 4 },
        ],
      },
    ],
  },
  "4.3": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: 1, value: [2, 3] },
          { name: "Username", value: "player001" },
          { name: { now: "Current Balance", after: "Balance" }, value: "2,450.00" },
          { name: "Status", value: "Normal" },
          { name: 4, value: "2026-10-02 14:20" },
          { name: 5, value: "2 days ago" },
        ],
      },
    ],
  },
  "4.4": {
    shots: [
      {
        kind: "dialog",
        title: 1,
        rows: [
          { type: "account", name: "Agent Account", value: "agent001" },
          { type: "radios", options: [2, 3, 4] },
        ],
      },
    ],
  },
  "5.1": {
    strips: [{ place: "搜尋欄的提示文字", cells: [1] }],
    shots: [
      {
        kind: "page",
        columns: [
          { name: 2, value: "Online" },
          { name: "Username", value: "player001" },
          { name: "Agent", value: "agent001" },
          { name: 3, value: "2,450.00" },
          { name: "Status", value: "Normal" },
          { name: 4, value: "AB12CD" },
          { name: 5, value: ["2026-08-15", "09:12"] },
          { name: "First Deposit Time", value: ["2026-08-15", "09:40"] },
          { name: "Last Login Time", value: ["2026-12-28", "20:14"] },
          { name: 6, value: ["2 days", "ago"] },
          { name: 7, value: "8 / 3" },
          { name: 8, value: "12,000.00" },
          { name: 9, value: "4,500.00" },
          { name: 10, value: "10.0.0.8" },
          { name: 11, value: "10.0.0.2" },
          { name: "KYC Status", value: [12, 13] },
          { name: 14, value: "Deposit" },
        ],
      },
    ],
  },
  "5.2": {
    strips: [{ place: "運營有寫、線上沒有的欄", cells: [6] }],
    shots: [
      {
        kind: "dialog",
        title: "Deposit",
        rows: [
          { type: "account", name: 1, value: "player001" },
          { type: "input", name: 2, hint: 3 },
          { type: "sum", text: 4 },
          { type: "input", name: 5, hint: "Please enter your password" },
        ],
      },
    ],
  },
  "5.3": {
    shots: [
      {
        kind: "dialog",
        name: "充值的確認彈窗",
        title: 1,
        rows: [
          { type: "text", text: 2 },
          { type: "amount", name: { now: "Recharge Amount", after: "Deposit Amount" }, value: "1,000" },
        ],
      },
      {
        kind: "dialog",
        name: "提款的確認彈窗，線上還沒有",
        title: "Confirmation",
        rows: [{ type: "text", text: 3 }],
      },
    ],
  },
  "6.1": {
    strips: [{ place: "新增彈窗的標題", cells: [1] }],
    shots: [
      {
        kind: "page",
        columns: [
          { name: { now: "Invitation Code", after: "Invite Code" }, value: "AB12CD" },
          { name: "Member Type", value: "Normal user" },
          { name: 2, value: "36" },
          { name: "Date Created", value: "2026-10-02 14:20:30" },
          { name: 3, value: [4, 5] },
        ],
      },
    ],
  },
  "12.1": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Account", value: "staff001" },
          { name: "Name", value: "Ana R." },
          { name: 1, value: "Cashier" },
          { name: "Status", value: "Normal" },
          { name: 2, value: "2026-10-02 14:20" },
          { name: "Remarks", value: "-" },
          { name: ACTION, value: ["View", "Edit", "Delete", 3] },
        ],
      },
    ],
  },
  "12.2": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: 1, value: "Cashier" },
          { name: 2, value: "2026-10-02 14:20" },
          { name: "Remarks", value: "-" },
          { name: ACTION, value: ["View", "Edit", "Delete"] },
        ],
      },
    ],
  },
}
