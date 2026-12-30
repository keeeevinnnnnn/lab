import type { PortalShotPlan } from "./shotTypes"

/** 已結算那一區的分組標題 */
const SETTLED_AREA = "Settled Area (by Time)"
/** 代理報表投注區的分組標題 */
const BETTING_AREA = "Betting Area (by time of bet)"

/** 每一節怎麼畫：投注站報表、代理報表、會員報表、佣金報表、投注記錄 */
// prettier-ignore
export const PORTAL_SHOTS_REPORT: Record<string, PortalShotPlan> = {
  "7.1": {
    strips: [
      { place: "頁籤", cells: [1] },
      { place: "篩選的快捷鈕", cells: [2] },
    ],
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Date", value: "2026-12-01" },
          { name: 3, value: "12" },
          { name: "Bet Amount", value: "91,200.00" },
          { name: "Refund", value: "0.00" },
          { name: 4, value: "86,400.00" },
          { name: "Payout", value: "76,540.00" },
          { name: "Deposit", value: "42,000.00" },
          { name: 5, value: "5,000.00" },
          { name: 6, value: "21,300.00" },
          { name: 7, value: "9,860.00" },
          { name: 8, value: "18" },
          { name: 9, value: "243" },
          { name: 10, value: ["1,200.00/", "860.00/0.00"] },
        ],
      },
    ],
  },
  "8.1": {
    // 含下級的字在 10.2 那一節
    strips: [{ place: "篩選，每個頁籤共用", cells: [{ now: "Contains sub Affiliate data", after: "Contains Sub-Agent Data" }] }],
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Agent Account", value: "agent001" },
          { name: "Number of wagering members", group: BETTING_AREA, value: "36" },
          { name: 1, group: BETTING_AREA, value: "1,204" },
          { name: 2, group: BETTING_AREA, value: "86,400.00" },
          { name: 3, group: SETTLED_AREA, value: "1,180" },
          { name: "Stake Amount", group: SETTLED_AREA, value: "84,900.00" },
          { name: 4, group: SETTLED_AREA, value: "1,150" },
          { name: 5, group: SETTLED_AREA, value: "82,000.00" },
          { name: 6, group: SETTLED_AREA, value: "-3,200.00" },
          { name: 7, group: SETTLED_AREA, value: "-2,900.00" },
        ],
      },
    ],
  },
  "8.2": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Account", value: "agent001" },
          { name: "Name", value: "Ana R." },
          { name: "Upline", value: "demo_agent" },
          { name: 1, value: "36" },
          { name: 2, value: "2,310" },
          { name: "Bet Amount", value: "48,000.00" },
          { name: "Valid Bet Amount", value: "47,200.00" },
          { name: 3, value: "120.00" },
          { name: 4, value: "0.00" },
          { name: 5, value: "-1,840.00" },
          { name: 6, value: "96.00" },
        ],
      },
    ],
  },
  "8.3": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Account", value: "agent001" },
          { name: 1, value: "12,000.00" },
          { name: 2, value: "500.00" },
          { name: "Withdrawal Amount", value: "4,500.00" },
          { name: 3, value: "0.00" },
          { name: 4, value: "300.00" },
          { name: 5, value: "88.00" },
          { name: 6, value: "0.00" },
        ],
      },
    ],
  },
  "9.1": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Username", value: "player001" },
          { name: "Upline", value: "agent001" },
          { name: 1, value: ["1,000.00", "200.00"] },
          { name: 3, group: 2, value: "42" },
          { name: 4, group: 2, value: "3,600.00" },
          { name: 5, value: "50.00/0.00" },
          { name: 6, value: "0.00" },
          { name: 7, group: SETTLED_AREA, value: "38" },
          { name: 8, group: SETTLED_AREA, value: "3,200.00" },
          { name: 9, group: SETTLED_AREA, value: "40" },
          { name: "Bet Amount", group: SETTLED_AREA, value: "3,400.00" },
          { name: "Profit/Loss", group: SETTLED_AREA, value: "-320.00" },
          { name: "Rebate", group: SETTLED_AREA, value: "16.00" },
        ],
      },
    ],
  },
  "9.2": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Username", value: "player001" },
          { name: 1, value: "210" },
          { name: "Bet Amount", value: "5,600.00" },
          { name: 2, value: "5,400.00" },
          { name: "Jackpot Rebate", value: "12.00" },
          { name: "Jackpot Payout", value: "0.00" },
          { name: 3, value: "-320.00" },
          { name: "Rebate Amount", value: "27.00" },
        ],
      },
    ],
  },
  "13.1": { shots: [{ kind: "rows", cells: [1, 2, 3, 4] }] },
  "13.2": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: 1, value: "2026-11-30" },
          { name: "Agent Account", value: "agent001" },
          { name: "Total Bet Amount", value: "432,000.00" },
          { name: 2, value: "420,000.00" },
          { name: "Settlement Amount", value: "8,400.00" },
          { name: "Other Fees", value: "0.00" },
          { name: 3, value: "8,400.00" },
          { name: 4, value: ["Settlement", "Cancel"] },
        ],
      },
    ],
  },
  "13.3": {
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Number", value: "1" },
          { name: "Plan Name", value: "Plan A" },
          { name: 1, value: "2026-10-02 14:20" },
          { name: 2, value: "agent001" },
          { name: 3, value: ["View", "Delete"] },
        ],
      },
    ],
  },
  "14.1": {
    strips: [
      { place: "篩選的名稱", cells: [1, { now: "Order Number", after: "Order No.", fileNo: "16.3" }] },
      { place: "篩選的提示文字", cells: [2, 3, 4, 5, 6] },
    ],
    shots: [
      {
        kind: "page",
        columns: [
          { name: 7, value: "player001" },
          { name: "Order No", value: "SP20261201" },
          { name: 8, value: ["2026-12-01", "20:14"] },
          { name: "Settle Time", value: ["2026-12-01", "22:05"] },
          { name: "Game Type", value: "Soccer" },
          { name: "Bet Type", value: "Single" },
          { name: 9, value: ["Demo League", "Team A VS B", "Home @1.95"] },
          { name: "Status", value: "Settled" },
          { name: 10, value: ["100.00 /", "95.00"] },
          { name: "Valid Bet Amount", value: "95.00" },
          { name: 11, value: "95.00" },
          { name: "Remark", value: "-" },
          { name: "Agent Rebate Amount", value: "0.20" },
          { name: 12, value: "0.50" },
          { name: 13, value: "View" },
        ],
      },
    ],
  },
  "14.2": {
    strips: [
      { place: "篩選的名稱", cells: [1, 3] },
      { place: "篩選的提示文字", cells: [2, 4, 5] },
    ],
    shots: [
      {
        kind: "page",
        columns: [
          { name: "Bet Time", value: ["2026-12-01", "20:14"] },
          { name: "Username", value: "player001" },
          { name: "Game Vendor", value: "Vendor A" },
          { name: "Platform", value: "Slots" },
          { name: "Game", value: "Demo Game" },
          { name: 6, value: "TP2026120100" },
          { name: 7, value: "50.00" },
          { name: 8, value: "50.00" },
          { name: 9, value: "0.10" },
          { name: 10, value: "0.00" },
          { name: "Rebate Amount", value: "0.25" },
          { name: "Status", value: "Settled" },
          { name: 11, value: ["2026-12-01", "20:16"] },
          { name: 12, value: "-50.00" },
        ],
      },
    ],
  },
}
