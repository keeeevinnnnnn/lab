import type {
  PortalCell,
  PortalColumn,
  PortalFilter,
  PortalShotPlan,
} from "./shotTypes"

/** 代理報表的三個頁籤 */
const AGENT_TABS = ["Sports", "3rd Party Games", "Funds Report"]
/** 會員報表與投注記錄的兩個頁籤 */
const GAME_TABS = ["Sports", "3rd Party Games"]
/** 佣金報表的四個頁籤，字在 13.1 那一塊 */
const COMMISSION_TABS = [
  { now: "Neg. profit report", after: "GGR Commission Report" },
  { now: "Turnover report", after: "Turnover Commission Report" },
  { now: "Neg. profit plan", after: "GGR Commission Plan" },
  { now: "Turnover plan", after: "Turnover Commission Plan" },
]
/** 已結算那一區的分組標題 */
const SETTLED_AREA = "Settled Area (by Time)"
/** 代理報表投注區的分組標題 */
const BETTING_AREA = "Betting Area (by time of bet)"

/** 代理報表與會員報表篩選列的前半段：日期快捷鈕 → 起訖日期 → 帳號 → 過濾測試帳號 */
const REPORT_FILTERS: PortalFilter[] = [
  { type: "chip", name: "Today", isOn: true },
  { type: "chip", name: "Yesterday" },
  { type: "chip", name: "This Week" },
  { type: "chip", name: "This Month" },
  { type: "chip", name: "Last Month" },
  { type: "date", days: ["2026-12-30", "2026-12-30"] },
  { type: "input", name: "Username", hint: "Please enter account" },
  { type: "check", name: "Filter test account" },
]
/** 查詢與匯出 */
const SEARCH_EXPORT: PortalFilter[] = [
  { type: "button", name: "Search" },
  { type: "button", name: "Export" },
]
/** 代理報表的篩選列，三個頁籤共用；含下級的字在 10.2 那一塊 */
const AGENT_FILTERS: PortalFilter[] = [
  ...REPORT_FILTERS,
  {
    type: "check",
    name: {
      now: "Contains sub Affiliate data",
      after: "Contains Sub-Agent Data",
    },
  },
  ...SEARCH_EXPORT,
]
/** 會員報表體育報表頁籤的篩選列 */
const PLAYER_SPORT_FILTERS: PortalFilter[] = [
  ...REPORT_FILTERS,
  ...SEARCH_EXPORT,
]
/** 會員報表第三方遊戲報表頁籤的篩選列，沒有過濾測試帳號與匯出 */
const PLAYER_THIRD_FILTERS: PortalFilter[] = [
  ...REPORT_FILTERS.filter(({ type }) => type !== "check"),
  { type: "button", name: "Search" },
]

/** 9.1 要改的字，9.2 的畫面也有這幾欄 */
const PLAYER_BET_CELLS: PortalCell[] = [
  {
    now: "Recharge amount/Withdrawal amount",
    after: "Deposit Amount\nWithdrawal Amount",
  },
  {
    now: "Bet(Calculate By Bet Time)",
    after: "Betting Activity (by Bet Time)",
  },
  { now: "Number of Bets", after: "Bets Placed/Count" },
  { now: "Stake", after: "Stake Amount" },
  { now: "Event amount/packet amount", after: "Bonus Amount" },
  { now: "Recharge discount/fee", after: "Deposit Adjustment" },
]
/** 9.2 要改的字，9.1 的畫面也有這幾欄 */
const PLAYER_SETTLED_CELLS: PortalCell[] = [
  { now: "Number of Valid Bets", after: "Valid Bets" },
  { now: "Valid bet amount", after: "Valid Bet Amount" },
  { now: "Number of Bets", after: "Settled Bets/Count" },
]

/** 會員報表體育報表頁籤的欄位，9.1 與 9.2 講的是同一張表的兩段 */
const getPlayerSportColumns = (
  [
    money = "",
    group = "",
    count = "",
    stake = "",
    bonus = "",
    fee = "",
  ]: PortalCell[],
  [valid = "", validAmount = "", settled = ""]: PortalCell[],
): PortalColumn[] =>
  // prettier-ignore
  [
    { name: "Username", values: ["player001", "player002"] },
    { name: "Upline", values: ["agent001", "agent001"] },
    { name: money, values: [{ now: "1,000.00/200.00", after: "1,000.00\n200.00" }, { now: "500.00/0.00", after: "500.00\n0.00" }] },
    { name: count, group, values: ["42", "10"] },
    { name: stake, group, values: ["3,600.00", "800.00"] },
    { name: bonus, values: ["50.00/0.00", "0.00/0.00"] },
    { name: fee, values: ["0.00", "0.00"] },
    { name: valid, group: SETTLED_AREA, values: ["38", "10"] },
    { name: validAmount, group: SETTLED_AREA, values: ["3,200.00", "800.00"] },
    { name: settled, group: SETTLED_AREA, values: ["40", "10"] },
    { name: "Bet Amount", group: SETTLED_AREA, values: ["3,400.00", "800.00"] },
    { name: "Profit/Loss", group: SETTLED_AREA, values: ["-320.00", "75.00"] },
    { name: "Rebate", group: SETTLED_AREA, values: ["16.00", "4.00"] },
  ]

/** 每一塊怎麼畫：投注站報表、代理報表、會員報表、佣金報表、投注記錄 */
// prettier-ignore
export const PORTAL_SHOTS_REPORT: Record<string, PortalShotPlan> = {
  "7.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版報表",
        filters: [
          { type: "date" },
          { type: "chip", name: "Today" },
          { type: "chip", name: "Yesterday" },
          { type: "chip", name: "This Week" },
          { type: "chip", name: 2 },
          { type: "chip", name: "This Month" },
          { type: "chip", name: "Last Month" },
          { type: "button", name: "Search" },
          { type: "button", name: "Export" },
        ],
        tabs: { names: [1], active: 0 },
        columns: [
          { name: "Date", values: ["2026-12-01", "2026-11-30"] },
          { name: 3, values: ["12", "12"] },
          { name: "Bet Amount", values: ["91,200.00", "88,400.00"] },
          { name: "Refund", values: ["0.00", "0.00"] },
          { name: 4, values: ["86,400.00", "84,100.00"] },
          { name: "Payout", values: ["76,540.00", "79,320.00"] },
          { name: "Deposit", values: ["42,000.00", "38,500.00"] },
          { name: 5, values: ["5,000.00", "0.00"] },
          { name: 6, values: ["21,300.00", "18,900.00"] },
          { name: 7, values: ["9,860.00", "4,780.00"] },
          { name: 8, values: ["18", "11"] },
          { name: 9, values: ["243", "231"] },
          { name: 10, values: ["1,200.00/860.00/0.00", "1,180.00/900.00/0.00"] },
        ],
      },
    ],
    marks: { 10: "五個字拼的，換成一個新字" },
  },
  "8.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版報表",
        filters: AGENT_FILTERS,
        tabs: { names: AGENT_TABS, active: 0 },
        columns: [
          { name: "Agent Account", values: ["agent001", "agent002"] },
          { name: "Number of wagering members", group: BETTING_AREA, values: ["36", "8"] },
          { name: 1, group: BETTING_AREA, values: ["1,204", "96"] },
          { name: 2, group: BETTING_AREA, values: ["86,400.00", "7,200.00"] },
          { name: 3, group: SETTLED_AREA, values: ["1,180", "96"] },
          { name: "Stake Amount", group: SETTLED_AREA, values: ["84,900.00", "7,200.00"] },
          { name: 4, group: SETTLED_AREA, values: ["1,150", "90"] },
          { name: 5, group: SETTLED_AREA, values: ["82,000.00", "6,900.00"] },
          { name: 6, group: SETTLED_AREA, values: ["-3,200.00", "410.00"] },
          { name: 7, group: SETTLED_AREA, values: ["-2,900.00", "440.00"] },
        ],
      },
    ],
  },
  "8.2": {
    shots: [
      {
        kind: "page",
        name: "電腦版報表",
        filters: AGENT_FILTERS,
        tabs: { names: AGENT_TABS, active: 1 },
        columns: [
          { name: "Account", values: ["agent001", "agent002"] },
          { name: "Name", values: ["Ana R.", "Leo M."] },
          { name: "Upline", values: ["demo_agent", "demo_agent"] },
          { name: 1, values: ["36", "8"] },
          { name: 2, values: ["2,310", "140"] },
          { name: "Bet Amount", values: ["48,000.00", "2,900.00"] },
          { name: "Valid Bet Amount", values: ["47,200.00", "2,900.00"] },
          { name: 3, values: ["120.00", "8.00"] },
          { name: 4, values: ["0.00", "0.00"] },
          { name: 5, values: ["-1,840.00", "95.00"] },
          { name: 6, values: ["96.00", "5.80"] },
        ],
      },
    ],
  },
  "8.3": {
    shots: [
      {
        kind: "page",
        name: "電腦版報表",
        filters: AGENT_FILTERS,
        tabs: { names: AGENT_TABS, active: 2 },
        columns: [
          { name: "Account", values: ["agent001", "agent002"] },
          { name: 1, values: ["12,000.00", "3,500.00"] },
          { name: 2, values: ["500.00", "0.00"] },
          { name: "Withdrawal Amount", values: ["4,500.00", "900.00"] },
          { name: 3, values: ["0.00", "0.00"] },
          { name: 4, values: ["300.00", "50.00"] },
          { name: 5, values: ["88.00", "0.00"] },
          { name: 6, values: ["0.00", "0.00"] },
        ],
      },
    ],
  },
  "9.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版報表",
        filters: PLAYER_SPORT_FILTERS,
        tabs: { names: GAME_TABS, active: 0 },
        columns: getPlayerSportColumns([1, 2, 3, 4, 5, 6], PLAYER_SETTLED_CELLS),
      },
    ],
    marks: { 5: "兩個字拼的，合成一個" },
  },
  "9.2": {
    shots: [
      {
        kind: "page",
        name: "電腦版報表",
        filters: PLAYER_SPORT_FILTERS,
        tabs: { names: GAME_TABS, active: 0 },
        columns: getPlayerSportColumns(PLAYER_BET_CELLS, [1, 2, 3]),
      },
    ],
  },
  "9.3": {
    shots: [
      {
        kind: "page",
        name: "電腦版報表",
        filters: PLAYER_THIRD_FILTERS,
        tabs: { names: GAME_TABS, active: 1 },
        columns: [
          { name: "Username", values: ["player001", "player002"] },
          { name: 1, values: ["210", "35"] },
          { name: "Bet Amount", values: ["5,600.00", "700.00"] },
          { name: 2, values: ["5,400.00", "700.00"] },
          { name: "Jackpot Rebate", values: ["12.00", "1.40"] },
          { name: "Jackpot Payout", values: ["0.00", "0.00"] },
          { name: 3, values: ["-320.00", "45.00"] },
          { name: "Rebate Amount", values: ["27.00", "3.50"] },
        ],
      },
    ],
  },
  "13.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版頁籤",
        tabs: { names: [1, 2, 3, 4], active: 0 },
      },
    ],
  },
  "13.2": {
    shots: [
      {
        kind: "page",
        name: "電腦版流水報表",
        filters: [
          { type: "input", name: "Agent Account", hint: "Agent Account" },
          { type: "select", name: "Settlement cycle", hint: "All Settlement Cycles" },
          { type: "date", name: "Time", days: ["Select Date"] },
          { type: "check", name: "Filter users with no commission data" },
          { type: "button", name: "Search" },
        ],
        tabs: { names: COMMISSION_TABS, active: 1 },
        columns: [
          { name: 1, values: ["2026-11-30", "2026-11-23"] },
          { name: "Agent Account", values: ["agent001", "agent002"] },
          { name: "Total Bet Amount", values: ["432,000.00", "61,000.00"] },
          { name: 2, values: ["420,000.00", "60,200.00"] },
          { name: "Settlement Amount", values: ["8,400.00", "1,204.00"] },
          { name: "Other Fees", values: ["0.00", "0.00"] },
          { name: 3, values: ["8,400.00", "1,204.00"] },
          { name: 4, values: [["Settlement", "Cancel"], ["Settlement", "Cancel"]], tone: "link" },
        ],
      },
    ],
  },
  "13.3": {
    shots: [
      {
        kind: "page",
        name: "電腦版方案",
        tabs: { names: COMMISSION_TABS, active: 2 },
        columns: [
          { name: "Number", values: ["1", "2"] },
          { name: "Plan Name", values: ["Plan A", "Plan B"] },
          { name: 1, values: ["2026-10-02 14:20", "2026-11-18 09:05"] },
          { name: 2, values: ["agent001", "agent002"] },
          { name: 3, values: [["View", "Delete"], ["View", "Delete"]], tone: "link" },
        ],
      },
    ],
  },
  "14.1": {
    shots: [
      {
        kind: "page",
        name: "電腦版篩選",
        filters: [
          { type: "select", name: 1, hint: 2 },
          { type: "chip", name: "Bet Time", isOn: true },
          { type: "chip", name: "Settle Time" },
          { type: "date" },
          { type: "input", name: "Match ID", hint: "Match ID" },
          { type: "select", name: "Status", hint: 3 },
          { type: "input", name: "Username", hint: "Username" },
          { type: "input", name: { now: "Order Number", after: "Order No." }, hint: { now: "Order Number", after: "Order No." } },
          { type: "input", name: 4, hint: 4 },
          { type: "input", name: 5, hint: 5 },
          { type: "input", name: 6, hint: 6 },
          { type: "select", name: "Bet Position", hint: "All" },
          { type: "button", name: "Search" },
          { type: "button", name: "Export" },
        ],
        tabs: { names: GAME_TABS, active: 0 },
      },
    ],
  },
  "14.2": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        tabs: { names: GAME_TABS, active: 0 },
        columns: [
          { name: 1, values: ["player001", "player002"] },
          { name: "Order No", values: ["SP2026120100", "SP2026120099"] },
          { name: 2, values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
          { name: "Settle Time", values: ["2026-12-01 22:05", "2026-12-01 21:30"] },
          { name: "Game Type", values: ["Basketball", "Football"] },
          { name: "Bet Type", values: ["Single", "Single"] },
          { name: 3, values: [["Demo League", "Team A VS Team B", "Pick: Home @1.95"], ["Demo League", "Team C VS Team D", "Pick: Away @2.10"]], tone: "lines" },
          { name: "Status", values: ["Settled", "Settled"] },
          { name: 4, values: ["100.00 / 95.00", "50.00 / 50.00"] },
          { name: "Valid Bet Amount", values: ["95.00", "50.00"] },
          { name: 5, values: ["95.00", "-50.00"] },
          { name: "Remark", values: ["-", "-"] },
          { name: "Agent Rebate Amount", values: ["0.20", "0.10"] },
          { name: 6, values: ["0.50", "0.25"] },
          { name: 7, values: ["View", "View"], tone: "link" },
        ],
      },
    ],
    marks: { 4: "兩個字拼的，合成一個" },
  },
  "14.3": {
    shots: [
      {
        kind: "page",
        name: "電腦版篩選",
        filters: [
          { type: "select", name: 1, hint: 2 },
          { type: "select", name: 3, hint: 4 },
          { type: "select", name: "Game Type", hint: "Please select the game category" },
          { type: "select", name: "Status", hint: 5 },
          { type: "input", name: "Username", hint: "Username" },
          { type: "chip", name: "Today", isOn: true },
          { type: "chip", name: "Yesterday" },
          { type: "date" },
          { type: "button", name: "Search" },
        ],
        tabs: { names: GAME_TABS, active: 1 },
      },
    ],
  },
  "14.4": {
    shots: [
      {
        kind: "page",
        name: "電腦版列表",
        tabs: { names: GAME_TABS, active: 1 },
        columns: [
          { name: "Bet Time", values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
          { name: "Username", values: ["player001", "player002"] },
          { name: "Game Vendor", values: ["Vendor A", "Vendor B"] },
          { name: "Platform", values: ["Slots", "Live"] },
          { name: "Game", values: ["Demo Game", "Demo Table"] },
          { name: 1, values: ["TP2026120100", "TP2026120099"] },
          { name: 2, values: ["50.00", "20.00"] },
          { name: 3, values: ["50.00", "20.00"] },
          { name: 4, values: ["0.10", "0.00"] },
          { name: 5, values: ["0.00", "0.00"] },
          { name: "Rebate Amount", values: ["0.25", "0.10"] },
          { name: "Status", values: ["Settled", "Settled"] },
          { name: 6, values: ["2026-12-01 20:16", "2026-12-01 19:43"] },
          { name: 7, values: ["-50.00", "18.00"] },
        ],
      },
    ],
  },
}
