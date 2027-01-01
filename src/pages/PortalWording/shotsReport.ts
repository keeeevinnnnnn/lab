import { PORTAL_SAME as SAME } from "./shotSame"
import type {
  PortalCell,
  PortalPair,
  PortalScreenFilter,
  PortalScreenLine,
  PortalShotPlan,
} from "./shotTypes"

/** 已結算那一區的分組標題 */
const SETTLED_AREA = "Settled Area (by Time)"
/** 兩張報表日期的快捷鈕 */
const QUICKS: PortalCell[] = [
  "Today",
  "Yesterday",
  { now: "This week", after: "This Week" },
  { now: "This month", after: "This Month" },
  { now: "Last month", after: "Last Month" },
]
/** 日期區間，預設是今天 */
const TODAY: PortalScreenFilter = { dates: ["2026-12-1", "2026-12-1"] }
/** 投注記錄的總計彈窗裡，跟報表同一筆的字 */
const TOTAL_WIN: PortalPair = {
  now: "Winning and Losing Amount",
  after: "Win/Loss Amount",
}

/** 待結算那幾列的操作 */
const SETTLE_ACTIONS: PortalScreenLine[] = [
  { text: "Settlement", look: "link" },
  { text: "Cancel", look: "link" },
]

/** 代理報表三個頁籤共用的篩選，含下級那個字列在 10.2 */
// prettier-ignore
const AGENT_FILTERS: PortalScreenFilter[] = [
  { quicks: QUICKS },
  TODAY,
  { icon: "user", name: "Username", hint: "Please Enter Account" },
  { check: "Filter test account" },
  { check: { now: "Contains sub Affiliate data", after: "Contains Sub-Agent Data" } },
  { button: "Search" },
  { button: "Export" },
]

/** 佣金報表的四個頁籤，字是這一節的前四個，on 是選中第幾個 */
const getCommissionTabs = (on: number) =>
  [1, 2, 3, 4].map((name) => ({ name, isOn: name === on }))

/** 每一節怎麼畫：投注站報表、代理報表、會員報表、佣金報表、投注記錄 */
// prettier-ignore
export const PORTAL_SHOTS_REPORT: Record<string, PortalShotPlan> = {
  "7.1": {
    shots: [
      {
        kind: "screen",
        filters: [
          TODAY,
          { quicks: ["Today", "Yesterday", 11, 2, 12, 13], isNoneOn: true },
          { button: "Search" },
          { button: "Export" },
        ],
        tabs: [{ name: 1, isOn: true }],
        hasTotal: true,
        columns: [
          { name: "Date", values: ["2026-12-01", "Total"] },
          { name: 3, values: ["12", "12"] },
          { name: "Bet Amount", values: ["91,200.00", "91,200.00"] },
          { name: "Refund", values: ["0.00", "0.00"] },
          { name: 4, values: ["86,400.00", "86,400.00"] },
          { name: "Payout", values: ["76,540.00", "76,540.00"] },
          { name: "Deposit", values: ["42,000.00", "42,000.00"] },
          { name: 5, values: ["5,000.00", "5,000.00"] },
          { name: 6, values: ["21,300.00", "21,300.00"] },
          { name: 7, values: ["9,860.00", "9,860.00"] },
          { name: 8, values: ["18", "18"] },
          { name: 9, values: ["243", "243"] },
          { name: 10, values: [["1,200.00/", "860.00/0.00"], ["1,200.00/", "860.00/0.00"]] },
        ],
      },
    ],
  },
  "8.1": {
    strips: [
      { place: "手機版卡片", cells: [10, 11] },
      { place: "手機版明細與總計的已結算區", cells: [9] },
    ],
    shots: [
      {
        kind: "screen",
        filters: AGENT_FILTERS,
        tabs: [{ name: "Sports", isOn: true }, { name: "3rd Party Games" }, { name: 12 }],
        hasTotal: true,
        columns: [
          { name: "Agent Account", values: ["agent001", "Total"] },
          { name: "Number of wagering members", group: 8, values: ["36", "36"] },
          { name: 1, group: 8, values: ["1,204", "1,204"] },
          { name: 2, group: 8, values: ["86,400.00", "86,400.00"] },
          { name: 3, group: SETTLED_AREA, values: ["1,180.00", "1,180.00"] },
          { name: "Stake Amount", group: SETTLED_AREA, values: ["84,900.00", "84,900.00"] },
          { name: 4, group: SETTLED_AREA, values: ["1,150.00", "1,150.00"] },
          { name: 5, group: SETTLED_AREA, values: ["82,000.00", "82,000.00"] },
          { name: 6, group: SETTLED_AREA, values: ["-3,200.00", "-3,200.00"] },
          { name: 7, group: SETTLED_AREA, values: ["-2,900.00", "-2,900.00"] },
        ],
      },
    ],
  },
  "8.2": {
    strips: [{ place: "手機版明細與總計", cells: [7] }],
    shots: [
      {
        kind: "screen",
        filters: AGENT_FILTERS,
        tabs: [{ name: "Sports" }, { name: "3rd Party Games", isOn: true }, { name: 8 }],
        hasTotal: true,
        columns: [
          { name: "Account", values: ["agent001", "Total"] },
          { name: "Name", values: ["Ana R.", ""] },
          { name: "Upline", values: ["demo_agent", ""] },
          { name: 1, values: ["36", "36"] },
          { name: 2, values: ["2,310", "2,310"] },
          { name: "Bet Amount", values: ["48,000.00", "48,000.00"] },
          { name: "Valid Bet Amount", values: ["47,200.00", "47,200.00"] },
          { name: 3, values: ["120.00", "120.00"] },
          { name: 4, values: ["0.00", "0.00"] },
          { name: 5, values: ["-1,840.00", "-1,840.00"] },
          { name: 6, values: ["96.00", "96.00"] },
        ],
      },
    ],
  },
  "8.3": {
    shots: [
      {
        kind: "screen",
        filters: AGENT_FILTERS,
        tabs: [{ name: "Sports" }, { name: "3rd Party Games" }, { name: 7, isOn: true }],
        hasTotal: true,
        columns: [
          { name: "Account", values: ["agent001", "Total"] },
          { name: 1, values: ["12,000.00", "12,000.00"] },
          { name: 2, values: ["500.00", "500.00"] },
          { name: "Withdrawal Amount", values: ["4,500.00", "4,500.00"] },
          { name: 3, values: ["0.00", "0.00"] },
          { name: 4, values: ["300.00", "300.00"] },
          { name: 5, values: ["88.00", "88.00"] },
          { name: 6, values: ["0.00", "0.00"] },
        ],
      },
    ],
  },
  "9.1": {
    strips: [
      { place: "手機版卡片", cells: [10] },
      { place: "手機版卡片與明細", cells: [11] },
    ],
    shots: [
      {
        kind: "screen",
        filters: [
          { quicks: QUICKS },
          TODAY,
          { icon: "user", name: "Username", hint: "Please Enter Account" },
          { check: "Filter test account" },
          { button: "Search" },
          { button: "Export" },
        ],
        tabs: [{ name: "Sports", isOn: true }, { name: "3rd Party Games" }],
        hasTotal: true,
        columns: [
          { name: "Username", values: ["player001", "Total"] },
          { name: "Upline", values: ["agent001", ""] },
          { name: 1, values: ["1,000.00", "1,000.00"] },
          { name: 1, isSecond: true, values: ["500.00", "500.00"] },
          { name: 3, group: 2, values: ["42", "42"] },
          { name: 4, group: 2, values: ["3,600.00", "3,600.00"] },
          { name: 5, values: ["100.00 / 20.00", "100.00 / 20.00"] },
          { name: 6, values: ["0.00", "0.00"] },
          { name: 7, group: SETTLED_AREA, values: ["38", "38"] },
          { name: 8, group: SETTLED_AREA, values: ["3,200.00", "3,200.00"] },
          { name: 9, group: SETTLED_AREA, values: ["40", "40"] },
          { name: "Bet Amount", group: SETTLED_AREA, values: ["3,400.00", "3,400.00"] },
          { name: "Profit/Loss", group: SETTLED_AREA, values: ["-320.00", "-320.00"] },
          { name: "Rebate", group: SETTLED_AREA, values: ["16.00", "16.00"] },
        ],
      },
    ],
  },
  "9.2": {
    strips: [{ place: "手機版明細與總計", cells: [7] }],
    shots: [
      {
        kind: "screen",
        filters: [
          { quicks: QUICKS },
          TODAY,
          { icon: "user", name: "Username", hint: "Please Enter Account" },
          { button: "Search" },
        ],
        tabs: [{ name: "Sports" }, { name: "3rd Party Games", isOn: true }],
        hasTotal: true,
        columns: [
          { name: "Username", values: ["player001", "Total"] },
          { name: 1, values: ["210", "210"] },
          { name: "Bet Amount", values: ["5,600.00", "5,600.00"] },
          { name: 2, values: ["5,400.00", "5,400.00"] },
          { name: 3, values: ["12.00", "12.00"] },
          { name: 4, values: ["0.00", "0.00"] },
          { name: 5, values: ["-320.00", "-320.00"] },
          { name: 6, values: ["27.00", "27.00"] },
        ],
      },
    ],
  },
  "13.1": {
    strips: [{ place: "按 Settlement 或 View 開的彈窗", cells: [6, 7] }],
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "user", name: "Agent Account", hint: "Agent Account" },
          { icon: "coin", name: "Settlement Cycle", hint: "All Settlement Cycles", isSelect: true },
          { icon: "book", name: "Time", hint: "Select Date" },
          { check: "Filter users with no commission data" },
          { button: "Search" },
        ],
        tabs: getCommissionTabs(2),
        columns: [
          { name: 5, values: ["2026-11-01 ~ 2026-11-30", "2026-10-01 ~ 2026-10-31", "2026-09-01 ~ 2026-09-30"] },
          { name: "Agent Account", values: ["agent001", "agent001", "agent001"] },
          { name: "Total Bet Amount", values: ["432,000.00", SAME, SAME] },
          { name: 6, values: ["420,000.00", SAME, SAME] },
          { name: "Settlement Amount", values: ["8,400.00", SAME, SAME] },
          { name: "Other Fees", values: ["", { text: "-100.00", look: "down" }, ""] },
          { name: 7, values: ["", "8,300.00", ""] },
          { name: 8, isWrap: true, values: [SETTLE_ACTIONS, { text: "View", look: "link" }, { text: "Recalculate", look: "link" }] },
        ],
      },
    ],
  },
  "13.2": {
    strips: [
      { place: "按 Add 開的彈窗", cells: [7] },
      { place: "按 View 開的彈窗", cells: [7, 6] },
    ],
    shots: [
      {
        kind: "screen",
        filters: [{ button: "+ Add" }],
        tabs: getCommissionTabs(3),
        columns: [
          { name: "Number", values: ["1", "2"] },
          { name: "Plan Name", values: ["Plan A", "Plan B"] },
          { name: 5, values: ["2026-10-02 14:20", "2026-11-18 09:30"] },
          { name: 6, values: ["agent001", "agent002"] },
          { name: 7, isWrap: true, values: [[{ text: "View", look: "link" }, { text: "Delete", look: "link" }], SAME] },
        ],
      },
    ],
  },
  "14.1": {
    strips: [
      { place: "右下角懸浮鈕開的總計", cells: [TOTAL_WIN] },
      { place: "手機版卡片、明細與總計", cells: [{ now: "Valid bet amount", after: "Valid Bet Amount" }] },
      { place: "手機版明細的主隊、客隊", cells: [{ now: "[主]", after: "H" }, { now: "[客]", after: "A" }] },
      { place: "串關注單按 Parlay Com Detail 開的彈窗", cells: [11] },
    ],
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "chart", name: 1, hint: 2, isSelect: true },
          { quicks: ["Bet Time", "Settle Time"] },
          TODAY,
          { icon: "code", name: "Match ID", hint: "Match ID" },
          { icon: "coin", name: "Status", hint: 4, isSelect: true },
          { icon: "user", name: "Username", hint: "Username" },
          { icon: "book", name: 3 },
          { icon: "home", name: 5 },
          { icon: "exit", name: 6 },
          { icon: "shield", name: 7 },
          { icon: "globe", name: "Bet Position", hint: "All", isSelect: true },
          { button: "Search" },
          { button: "Export" },
        ],
        tabs: [{ name: "Sports", isOn: true }, { name: "3rd Party Games" }],
        columns: [
          { name: 8, values: ["player001", "player002"] },
          { name: 9, values: ["SP261201", "SP261202"] },
          { name: 10, values: [["2026-12-01", "20:14:05"], ["2026-12-01", "20:31:40"]] },
          { name: "Settle Time", values: [["2026-12-01", "22:05:18"], "-"] },
          { name: "Game Type", values: ["Soccer", "Basketball"] },
          { name: "Bet Type", values: ["Single betslip", "2C1"] },
          { name: 11, values: [["Demo League", "[H] Team A VS.", "Team B [A]", "Type: 1X2", "Pick: Home @1.95"], SAME] },
          { name: "Status", values: ["Win", "UnSettled"] },
          { name: 12, values: [["100.00(PHP)/", "100.00(PHP)", "100.00(PHP)/", "100.00(PHP)"], SAME] },
          { name: "Valid Bet Amount", values: [["95.00(PHP)", "95.00(PHP)"], SAME] },
          { name: 13, values: [["95.00(PHP)", "95.00(PHP)"], SAME] },
          { name: 14, values: ["-", "-"] },
          { name: "Agent Rebate Amount", values: [["0.20(PHP)", "0.20(PHP)"], SAME] },
          { name: 15, values: [["0.50(PHP)", "0.50(PHP)"], SAME] },
          { name: 16, values: ["", { text: "Parlay Com Detail", look: "link" }] },
        ],
      },
    ],
  },
  "14.2": {
    strips: [
      { place: "右下角懸浮鈕開的總計", cells: [TOTAL_WIN] },
      { place: "手機版明細", cells: [{ now: "Order Time", after: "Bet Time" }] },
    ],
    shots: [
      {
        kind: "screen",
        filters: [
          { icon: "chart", name: 1, hint: 2, isSelect: true },
          { icon: "chart", name: 3, hint: 4, isSelect: true },
          { icon: "chart", name: "Game Type", hint: "Please Select The Game Category", isSelect: true },
          { icon: "coin", name: "Status", hint: 5, isSelect: true },
          { icon: "user", name: "Username", hint: "Username" },
          { quicks: ["Today", "Yesterday"] },
          TODAY,
          { button: "Search" },
        ],
        tabs: [{ name: "Sports" }, { name: "3rd Party Games", isOn: true }],
        columns: [
          { name: "Bet Time", values: [["2026-12-01", "20:14:05"], ["2026-12-01", "20:31:40"]] },
          { name: "Username", values: ["player001", "player002"] },
          { name: "Game Vendor", values: ["Vendor A", SAME] },
          { name: "Platform", values: ["Slots", SAME] },
          { name: "Game", values: ["Demo Game", SAME] },
          { name: 6, values: ["TP261201", "TP261202"] },
          { name: 7, values: ["50.00(PHP)", SAME] },
          { name: 8, values: ["50.00(PHP)", SAME] },
          { name: 9, values: ["0.10(PHP)", SAME] },
          { name: 10, values: ["0.00(PHP)", SAME] },
          { name: 11, values: ["0.25(PHP)", SAME] },
          { name: "Status", values: ["Settled", "Unsettled"] },
          { name: 12, values: [["2026-12-01", "20:16:22"], SAME] },
          { name: 13, values: [{ text: "-50.00(PHP)", look: "down" }, { text: "0.00(PHP)", look: "down" }] },
        ],
      },
    ],
  },
}
