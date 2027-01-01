import { PORTAL_SAME as SAME } from "./shotSame"
import type { PortalPair, PortalScreenLine, PortalShotPlan } from "./shotTypes"

/** 表格最後一欄的欄名，這兩頁的表格沒有列到它 */
const ACTION = { now: "Action", after: "Manage", fileNo: "15.2" }

/** 代理列表的操作欄 */
const AGENT_ACTIONS: PortalScreenLine[] = [
  { text: "Deposit", look: "link" },
  { text: 11, look: "link" },
  { text: "Commission setting", look: "link" },
  { text: "Status", look: "link" },
]
/** 看、改、刪三個操作 */
const EDIT_ACTIONS: PortalScreenLine[] = [
  { text: "View", look: "link" },
  { text: "Edit", look: "link" },
  { text: "Delete", look: "link" },
]
/** 人數是 0，一樣點得開 */
const ZERO: PortalScreenLine = { text: "0", look: "link" }

/** 兩個 2FA 彈窗裡，重新產生 QR Code 的按鈕 */
const RESET_QR: PortalPair = {
  now: "Click here to void previous captcha",
  after: "Reset QR Code",
}

/** 每一節怎麼畫：選單與麵包屑、登入頁、直屬代理管理、直屬會員管理、邀請碼管理、子帳號管理 */
// prettier-ignore
export const PORTAL_SHOTS_ACCOUNT: Record<string, PortalShotPlan> = {
  "2.1": {
    shots: [
      {
        kind: "menu",
        items: [
          { icon: "home", name: 8, isActive: true },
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
          { icon: "book", name: "Bet Record" },
          { icon: "users", name: "Sub-Account Management" },
        ],
      },
    ],
  },
  "2.2": { shots: [{ kind: "rows", cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] }] },
  "3.1": { shots: [{ kind: "login", label: 1, hint: 2 }] },
  "3.2": {
    strips: [
      { place: "代理登入，按 Google Verification Code 卡片開的彈窗", cells: [RESET_QR] },
      { place: "投注站登入，GGR(Daily) 圖表的切換", cells: [{ now: "This month", after: "This Month" }, { now: "Last month", after: "Last Month" }] },
    ],
    shots: [
      { kind: "cards", name: "代理登入看到的卡片", cards: [{ name: 1, value: "₱ 2,450.00" }, { name: "Google Verification Code", value: "Create key" }, { name: "Agent Commission", value: "₱ 320.00" }] },
      {
        kind: "dialog",
        name: "投注站登入，在 Cash Balance 卡片按 Change 開的彈窗",
        title: "Update Cash Balance",
        rows: [
          { type: "input", icon: "swap", name: "Update Type", hint: "Increase", isFilled: true },
          { type: "input", name: "Change Amount", hint: "Change Amount" },
          { type: "input", icon: "lock", name: "Login Password", hint: "Login Password" },
          { type: "input", icon: "pen", name: 2, hint: 2 },
        ],
      },
    ],
  },
  "4.1": {
    strips: [{ place: "Status 下拉的選項", cells: [{ of: 4, now: "Frozen" }, { of: 4, now: "Disabled" }] }, { place: "手機版明細的按鈕", cells: [10, 14, "Commission setting", "Status"] }, { place: "按 Commission setting 開的彈窗", cells: [{ now: "Select Negative Profit Commission Plan", after: "Select GGR Commission Plan" }] }, { place: "新增代理的表單（要有權限）", cells: [5] }],
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "info", name: "Status", hint: "All Status", isSelect: true },
          { icon: "user", name: "Username", hint: 13 },
          { icon: "pen", name: 12, hint: 1 },
          { button: "Search" },
        ],
        columns: [
          { name: "Agent", values: ["agent001", "agent002", "agent003", "agent004", "agent005"] },
          { name: 2, values: [{ text: "128", look: "link" }, ZERO, ZERO, ZERO, ZERO] },
          { name: 3, values: [{ text: "12", look: "link" }, ZERO, ZERO, ZERO, ZERO] },
          { name: 4, values: [{ text: "Normal", look: "green" }, { text: { of: 4, now: "Frozen" }, look: "red" }, { text: { of: 4, now: "Disabled" }, look: "gray" }, { text: "DisabledAll", look: "gray" }, { text: "Unknown", look: "gray" }] },
          { name: 5, values: ["Philippines", "Philippines", "Philippines", "Philippines", "Philippines"] },
          { name: "Currency", values: ["PHP", "PHP", "PHP", "PHP", "PHP"] },
          { name: 6, values: ["2025-10-02 14:20", "2026-12-01 10:05", "2026-11-18 09:30", "2026-11-02 16:45", "2026-10-20 11:15"] },
          { name: 7, values: ["393 days ago", { text: { of: 7, now: "Not logged" } }, "Today", "1 day ago", "20 days ago"] },
          { name: 8, values: ["VIP", "", "", "", ""] },
          { name: 9, isWrap: true, values: [AGENT_ACTIONS, SAME, SAME, SAME, SAME] },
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
          { type: "input", name: 3, hint: 4 },
          { type: "sum", text: "Credit Balance: 12,345.00" },
        ],
      },
      {
        kind: "dialog",
        name: "按下確定後的第二個彈窗",
        rows: [
          { type: "amount", name: 3, value: "1,000.00" },
          { type: "text", text: 5 },
        ],
      },
    ],
  },
  "4.3": {
    shots: [
      {
        kind: "screen",
        hasBack: true,
        columns: [
          { name: 1, values: [{ text: { of: 1, now: "Online" } }, { text: { of: 1, now: "Offline" } }, SAME, SAME, SAME] },
          { name: "Username", values: ["player001", "player002 (Ana R.)", "player003", "player004", "player005"] },
          { name: 2, values: ["2,450.00", "0.00", "120.00", "0.00", "0.00"] },
          { name: 3, values: [{ text: "Normal", look: "green" }, { text: { of: 3, now: "Frozen" }, look: "red" }, { text: { of: 3, now: "Disabled" }, look: "gray" }, { text: "DisabledAll", look: "gray" }, { text: "Unknown", look: "gray" }] },
          { name: 4, values: ["2026-10-02 14:20", "2026-12-01 10:05", "2026-11-18 09:30", "2026-11-02 16:45", "2026-10-20 11:15"] },
          { name: 5, values: ["Today", { text: { of: 5, now: "Not logged" } }, "1 day ago", "20 days ago", "36 days ago"] },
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
  "4.5": {
    shots: [
      {
        kind: "screen",
        hasBack: true,
        columns: [
          { name: "Agent", values: ["agent011", "agent012", "agent013"] },
          { name: 1, values: [{ text: "36", look: "link" }, ZERO, ZERO] },
          { name: 2, values: [{ text: "2", look: "link" }, ZERO, ZERO] },
          { name: 3, values: [{ text: "Normal", look: "green" }, { text: { of: 3, now: "Frozen" }, look: "red" }, { text: { of: 3, now: "Disabled" }, look: "gray" }] },
          { name: 4, values: ["Philippines", SAME, SAME] },
          { name: "Currency", values: ["PHP", SAME, SAME] },
          { name: 5, values: ["2026-10-02 14:20", "2026-12-01 10:05", "2026-11-18 09:30"] },
          { name: 6, values: ["Today", { text: { of: 6, now: "Not logged" } }, "20 days ago"] },
          { name: "Remarks", values: ["VIP", "", ""] },
        ],
      },
    ],
  },
  "5.1": {
    strips: [
      { place: "All Status 下拉的選項", cells: [{ of: 4, now: "Frozen" }, { of: 4, now: "Disabled" }] },
      { place: "Time 下拉的選項", cells: [6] },
    ],
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "info", name: "All Status", hint: "Please Select Status", isSelect: true },
          { icon: "user", name: "Username", hint: 16 },
          { icon: "pen", name: 15, hint: 1 },
          { icon: "book", name: "Time", hint: "Please Select", isSelect: true },
          { dates: ["Start Time", "End Time"] },
          { button: "Search" },
        ],
        columns: [
          { name: 2, values: [{ text: { of: 2, now: "Online" } }, { text: { of: 2, now: "Offline" } }, SAME, SAME, SAME, SAME] },
          { name: "Username", values: ["player001", "player002", "player003", "player004", "player005", "player006"] },
          { name: "Agent", values: ["agent001", SAME, SAME, SAME, SAME, SAME] },
          { name: 3, values: ["2,450", "0", "120", "0", "0", "0"] },
          { name: 4, values: [{ text: "Normal", look: "green" }, { text: { of: 4, now: "Frozen" }, look: "blue" }, { text: { of: 4, now: "Disabled" }, look: "red" }, { text: "DisabledAll", look: "red" }, { text: "Under Review", look: "orange" }, { text: "Removed", look: "gray" }] },
          { name: 5, values: ["AB12CD", SAME, SAME, SAME, SAME, SAME] },
          { name: 6, values: ["2026-08-15 09:12", SAME, SAME, SAME, SAME, SAME] },
          { name: "First Deposit Time", values: ["2026-08-15 09:40", "--", SAME, SAME, SAME, SAME] },
          { name: "Last Login Time", values: ["2026-12-28 20:14", "--", SAME, SAME, SAME, SAME] },
          { name: 7, values: ["2 days ago", { text: { of: 7, now: "Not logged" } }, "Today", "1 day ago", SAME, SAME] },
          { name: 8, values: ["8 / 3", "0 / 0", SAME, SAME, SAME, SAME] },
          { name: 9, values: ["12,000", "0", SAME, SAME, SAME, SAME] },
          { name: 10, values: ["4,500", "0", SAME, SAME, SAME, SAME] },
          { name: 11, values: ["10.0.0.8", "", SAME, SAME, SAME, SAME] },
          { name: 12, values: ["10.0.0.2", SAME, SAME, SAME, SAME, SAME] },
          { name: 13, values: [{ text: { of: 13, now: "verified" }, look: "up" }, { text: { of: 13, now: "Not vertified" }, look: "down" }, { text: "Review pending", look: "info" }, { text: "Verification failed", look: "down" }, { text: "Additional Info", look: "warn" }, { text: "Under Review", look: "violet" }] },
          { name: 14, values: [{ text: "Deposit", look: "link" }, SAME, SAME, SAME, SAME, SAME] },
        ],
      },
    ],
  },
  "5.2": {
    shots: [
      {
        kind: "dialog",
        title: "Deposit",
        rows: [
          { type: "account", name: 1, value: "player001" },
          { type: "input", name: 2, hint: 3 },
          { type: "sum", text: 4 },
          { type: "input", name: 5, hint: "Please Enter Your Password" },
        ],
      },
    ],
  },
  "5.3": {
    shots: [
      {
        kind: "dialog",
        title: 1,
        rows: [
          { type: "text", text: 2 },
          { type: "amount", name: { now: "Recharge Amount", after: "Deposit Amount" }, value: "1,000" },
        ],
      },
    ],
  },
  "6.1": {
    strips: [{ place: "按 QR Code 開的彈窗標題", cells: [5] }],
    shots: [
      {
        kind: "screen",
        name: "列表",
        filters: [{ button: "+ Add" }],
        columns: [
          { name: 1, values: ["AB12CD", "EF34GH"] },
          { name: "Member Type", values: ["Normal user", "DL user"] },
          { name: 2, values: [{ text: "36", look: "link" }, "0"] },
          { name: "Date Created", values: ["2026-10-02 14:20:30", "2026-11-18 09:30:12"] },
          { name: 3, isWrap: true, values: [[{ text: 4, look: "link" }, { text: 5, look: "link" }], SAME] },
        ],
      },
      {
        kind: "dialog",
        name: "按 Add 開的彈窗",
        title: 6,
        rows: [
          { type: "text", text: "Blank automatically generated" },
          { type: "input", name: 1, hint: "Enter 4–16 Letters, Numbers, Or Underscores" },
        ],
      },
    ],
  },
  "12.1": {
    strips: [
      { place: "Status 下拉的選項", cells: [{ of: 2, now: "Block Up" }] },
      { place: "按 2FA QR Code 開的彈窗", cells: [RESET_QR] },
    ],
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "user", name: "Account", hint: "Account" },
          { icon: "user", name: "Name", hint: "Name" },
          { icon: "user", name: "Status", hint: "All", isSelect: true },
          { button: "Search" },
          { button: "+ Add" },
        ],
        tabs: [{ name: 5, isOn: true }, { name: 6 }],
        columns: [
          { name: "Account", values: ["staff001", "staff002"] },
          { name: "Name", values: ["Ana R.", "Ben T."] },
          { name: 1, values: ["Cashier", "Manager"] },
          { name: 2, values: [{ text: "Normal", look: "green" }, { text: { of: 2, now: "Block Up" }, look: "red" }] },
          { name: 3, values: ["2026-10-02 14:20", "2026-11-18 09:30"] },
          { name: "Remarks", values: ["", ""] },
          { name: ACTION, isWrap: true, values: [[...EDIT_ACTIONS, { text: 4, look: "link" }], SAME] },
        ],
      },
      {
        kind: "dialog",
        name: "按 Add、Edit 或 View 開的彈窗",
        title: "Edit",
        rows: [
          { type: "input", icon: "user", name: "Username", hint: "staff001", isFilled: true },
          { type: "input", icon: "lock", name: "Password", hint: "Password" },
          { type: "input", icon: "shield", name: 1, hint: "Cashier", isFilled: true },
          { type: "input", icon: "users", name: "Account Name", hint: "Ana R.", isFilled: true },
          { type: "input", icon: "book", name: "Remarks", hint: "Remarks" },
          { type: "choice", name: "Account Status", options: ["Normal", { now: "Disabled", after: "Deactivated" }] },
        ],
      },
    ],
  },
  "12.2": {
    strips: [{ place: "按 Add、Edit 或 View 開的彈窗", cells: [1] }],
    shots: [
      {
        kind: "screen",
        filters: [{ icon: "user", name: 1 }, { button: "Search" }, { button: "+ Add" }],
        tabs: [{ name: 3 }, { name: 4, isOn: true }],
        columns: [
          { name: 1, values: ["Cashier", "Manager"] },
          { name: 2, values: ["2026-10-02 14:20", "2026-11-18 09:30"] },
          { name: "Remarks", values: ["", ""] },
          { name: ACTION, isWrap: true, values: [EDIT_ACTIONS, SAME] },
        ],
      },
    ],
  },
}
