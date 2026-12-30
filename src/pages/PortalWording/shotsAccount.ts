import type { PortalShotPlan } from "./shotTypes"

/** 表格最後一欄的欄名，每一頁共用同一個字 */
const ACTION = { now: "Action", after: "Manage" }
/** 邀請碼的欄名，跟會員列表共用同一個字 */
const INVITE_CODE = { now: "Invitation Code", after: "Invite Code" }

/** 每一塊怎麼畫：選單與麵包屑、登入頁、直屬代理管理、直屬會員管理、邀請碼管理、子帳號管理 */
// prettier-ignore
export const PORTAL_SHOTS_ACCOUNT: Record<string, PortalShotPlan> = {
  "2.2": {
    shots: [
      {
        kind: "menu",
        name: "側邊欄",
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
  "2.3": { shots: [{ kind: "crumb", name: "頁面最上面那一條" }] },
  "3.1": { shots: [{ kind: "login", name: "登入頁", label: 1, hint: 2 }] },
  "4.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "select", name: "Status", hint: "All Status" },
          { type: "select", name: "Username", hint: "Select Account" },
          { type: "input", name: "Manual Input", hint: 1 },
          { type: "button", name: "Search" },
        ],
        columns: [
          { name: "Agent", values: ["agent001", "agent002"] },
          { name: 2, values: ["128", "0"], tone: "link" },
          { name: 3, values: ["12", "0"], tone: "link" },
          { name: "Status", values: ["Normal", "Normal"], tone: "good" },
          { name: 4, values: ["PH", "PH"] },
          { name: "Currency", values: ["PHP", "PHP"] },
          { name: 5, values: ["2026-10-02 14:20", "2026-11-18 09:05"] },
          { name: 6, values: ["393 days ago", 7] },
          { name: 8, values: ["-", "-"] },
          { name: 9, values: [["Deposit", "Change password", "Commission setting", "Status"], ["Deposit", "Change password", "Commission setting", "Status"]], tone: "link" },
        ],
      },
      {
        kind: "phone",
        name: "手機版明細",
        title: "Detail",
        rows: [
          { name: "Agent Account", value: "agent001", tone: "link" },
          { name: 2, value: "128 ›", tone: "link" },
          { name: 3, value: "12 ›", tone: "link" },
          { name: "State", value: "Normal", tone: "good" },
          { name: 4, value: "PH" },
          { name: "Currency", value: "PHP" },
          { name: 5, value: "2026-10-02 14:20" },
          { name: 6, value: "393 days ago" },
        ],
        buttons: [
          { name: 10, tone: "violet" },
          { name: "Edit Password", tone: "red" },
          { name: "Commission Setting", tone: "blue" },
          { name: "Status", tone: "blue" },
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
        name: "電腦版列表",
        columns: [
          { name: 1, values: [2, 3] },
          { name: "Username", values: ["player001", "player002"] },
          { name: { now: "Current Balance", after: "Balance" }, values: ["2,450.00", "0.00"] },
          { name: "Status", values: ["Normal", "Normal"], tone: "good" },
          { name: 4, values: ["2026-10-02 14:20", "2026-11-18 09:05"] },
          { name: 5, values: ["2 days ago", "41 days ago"] },
        ],
      },
    ],
  },
  "4.4": {
    shots: [
      {
        kind: "dialog",
        name: "改狀態的彈窗",
        title: 1,
        rows: [
          { type: "account", name: "Agent Account", value: "agent001" },
          { type: "radios", options: [2, 3, 4] },
        ],
      },
    ],
  },
  "5.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "select", name: "All Status", hint: "Please select status" },
          { type: "select", name: "Username", hint: "Select Account" },
          { type: "input", name: "Manual Input", hint: 1 },
          { type: "select", name: "Time", hint: "Please select" },
          { type: "date", days: ["Start Time", "End Time"] },
          { type: "button", name: "Search" },
        ],
        columns: [
          { name: 2, values: ["Online", "Offline"] },
          { name: "Username", values: ["player001", "player002"] },
          { name: "Agent", values: ["agent001", "agent001"] },
          { name: 3, values: ["2,450.00", "0.00"] },
          { name: "Status", values: ["Normal", "Normal"], tone: "good" },
          { name: 4, values: ["AB12CD", "AB12CD"] },
          { name: 5, values: ["2026-08-15 09:12", "2026-11-18 09:05"] },
          { name: "First Deposit Time", values: ["2026-08-15 09:40", "--"] },
          { name: "Last Login Time", values: ["2026-12-28 20:14", "2026-11-19 10:02"] },
          { name: 6, values: ["2 days ago", "41 days ago"] },
          { name: 7, values: ["8 / 3", "0 / 0"] },
          { name: 8, values: ["12,000.00", "0.00"] },
          { name: 9, values: ["4,500.00", "0.00"] },
          { name: 10, values: ["10.0.0.8", "10.0.0.9"] },
          { name: 11, values: ["10.0.0.2", "10.0.0.9"] },
          { name: "KYC Status", values: [12, 13], tone: ["ok", "red"] },
          { name: 14, values: ["Deposit", "Deposit"], tone: "link" },
        ],
      },
    ],
  },
  "5.2": {
    shots: [
      {
        kind: "dialog",
        name: "充值彈窗",
        title: "Deposit",
        rows: [
          { type: "account", name: 1, value: "player001" },
          { type: "input", name: 2, hint: 3 },
          { type: "sum", text: 4 },
          { type: "input", name: 5, hint: "Please enter your password" },
        ],
      },
    ],
    absent: { 6: "線上這個彈窗沒有 Upline，畫不出來" },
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
        name: "提款的確認彈窗",
        title: "Confirmation",
        rows: [{ type: "text", text: 3 }],
        missing: "線上沒有會員的提款彈窗",
      },
    ],
  },
  "6.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [{ type: "button", name: "+ Add" }],
        columns: [
          { name: INVITE_CODE, values: ["AB12CD", "EF34GH"] },
          { name: "Member Type", values: ["Normal user", "Normal user"] },
          { name: 2, values: ["36", "0"], tone: "link" },
          { name: "Date Created", values: ["2026-10-02 14:20:30", "2026-11-18 09:05:12"] },
          { name: 3, values: [[4, 5], [4, 5]], tone: "link" },
        ],
      },
      {
        kind: "dialog",
        name: "新增彈窗",
        title: 1,
        rows: [
          { type: "tip", text: "Blank automatically generated" },
          { type: "input", name: INVITE_CODE, hint: "Enter 4–16 letters, numbers, or underscores" },
        ],
      },
    ],
  },
  "12.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "input", name: "Account", hint: "Account" },
          { type: "input", name: "Name", hint: "Name" },
          { type: "select", name: "Status", hint: "All" },
          { type: "button", name: "Search" },
          { type: "button", name: "+ Add" },
        ],
        tabs: { names: ["Sub-Account Management", "Sub- Account Permission Management"], active: 0 },
        columns: [
          { name: "Account", values: ["staff001", "staff002"] },
          { name: "Name", values: ["Ana R.", "Leo M."] },
          { name: 1, values: ["Cashier", "Cashier"] },
          { name: "Status", values: ["Normal", "Normal"], tone: "good" },
          { name: 2, values: ["2026-10-02 14:20", "2026-11-18 09:05"] },
          { name: "Remarks", values: ["-", "-"] },
          { name: ACTION, values: [["View", "Edit", "Delete", 3], ["View", "Edit", "Delete", 3]], tone: "link" },
        ],
      },
    ],
  },
  "12.2": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        filters: [
          { type: "input", name: 1, hint: 1 },
          { type: "button", name: "Search" },
          { type: "button", name: "+ Add" },
        ],
        tabs: { names: ["Sub-Account Management", "Sub- Account Permission Management"], active: 1 },
        columns: [
          { name: 1, values: ["Cashier", "Supervisor"] },
          { name: 2, values: ["2026-10-02 14:20", "2026-11-18 09:05"] },
          { name: "Remarks", values: ["-", "-"] },
          { name: ACTION, values: [["View", "Edit", "Delete"], ["View", "Edit", "Delete"]], tone: "link" },
        ],
      },
    ],
  },
}
