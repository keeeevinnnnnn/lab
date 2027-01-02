import type { PortalWord, PortalWordPage } from "./types"

/** 手機版點開一列的明細，與懸浮鈕的總計，兩個彈窗用同一批字 */
const PHONE_POPUPS = "手機版明細與總計"
/** 手機版列表的一張卡片 */
const PHONE_CARD = "手機版卡片"

/** 要改的字：投注站報表 */
// prettier-ignore
export const PORTAL_WORDS_STATION: PortalWordPage = {
  no: "7",
  title: "投注站報表",
  change: "R11 · Station Report",
  summary: "投注站登入才看得到這一頁。",
  crumbNow: "Station Report",
  crumb: "Home > Station Report",
  blocks: [
    {
      no: "7.1",
      title: "日報表",
      lead: "手機版沒有內容，只有頁名與頁籤。",
      unseen: ["匯出檔的欄名也改成 Balance Summary"],
      words: [
        { now: "DailyReport", after: "Daily Report", look: "tab" },
        { now: "Last weed", after: "Last Week", look: "button" },
        { now: "Number of agents", after: "Agents" },
        { now: "Valid bet", after: "Valid Bet" },
        { now: "Manual deposit", after: "Manual Deposit" },
        { now: "Withdrawal", after: "Withdrawals" },
        { now: "Gross profit", after: "Gross Profit" },
        { now: "Add Member", after: "New Members" },
        { now: "Active member", after: "Active Members" },
        { now: "SPORT/ThirdBalance/LockingQuota", after: "Balance Summary", more: "五個字合成一個。格子裡照舊三個數字：體育、三方、鎖定的額度" },
        { now: "This week", after: "This Week", look: "button" },
        { now: "This month", after: "This Month", look: "button" },
        { now: "Last month", after: "Last Month", look: "button" },
      ],
    },
  ],
}

/** 代理報表第三個頁籤的字，三節都看得到 */
const FUND_TAB: PortalWord = {
  now: "Funds Report",
  after: "Fund Reports",
  look: "tab",
}

/** 要改的字：代理報表 */
// prettier-ignore
export const PORTAL_WORDS_AGENT_REPORT: PortalWordPage = {
  no: "8",
  title: "代理報表",
  change: "R12 · Agent Performance Report",
  summary: "",
  crumbNow: "Agent Report",
  crumb: "Home > Agent Performance Report",
  blocks: [
    {
      no: "8.1",
      title: "體育報表（Sports）",
      mores: ["手機版卡片的 Member Win/Loss 改放不含返水的數字，現在放成含返水的"],
      unseen: ["匯出檔有兩欄 Stake Amount，不是重複：前面是投注，後面是已結算"],
      contents: ["**Member Win/Loss** 不含返水，**Actual Win/Loss** 含返水"],
      words: [
        { now: "Number of bets", after: "Bets Placed", phone: [{ now: "Bet Count", place: PHONE_POPUPS }] },
        { now: "Stake", after: "Stake Amount", phone: [{ now: "Bet Amount", place: `${PHONE_POPUPS}的投注區`, fileNo: "17.1" }] },
        { now: "Number of Bets", after: "Settled Bets/Count", fileNo: "15.6", phone: [{ now: "Number of Bets", place: PHONE_POPUPS, fileNo: "15.7" }] },
        { now: "Number of valid bets", after: "Valid Bets", phone: [{ now: "Number of Valid Bets", place: "手機版總計" }] },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Member Win/Loss (excl. rebate)", after: "Member Win/Loss", phone: [{ now: "Win/Lose (no rebate)", place: "手機版卡片、明細與總計" }] },
        { now: "Actual Win/Loss (incl. rebate)", after: "Actual Win/Loss", phone: [{ now: "Actual result (incl. rebate)", place: PHONE_POPUPS }] },
        { now: "Betting Area (by time of bet)", after: "Betting Activity (by Bet Time)", look: "title" },
        { now: "Bet Amount", after: "Stake Amount", fileNo: "16.3" },
        { now: "Bet Amount (Bet Area)", after: "Stake Amount (Bet Area)" },
        { now: "Bet Amount (Settled Area)", after: "Stake Amount (Settled Area)" },
        FUND_TAB,
      ],
    },
    {
      no: "8.2",
      title: "第三方遊戲報表（3rd Party Games）",
      words: [
        { now: "Membership Number", after: "Player Count" },
        { now: "Bet Count", after: "Transactions/Count" },
        { now: "Third-party Jackpot Contribution", after: "Jackpot Contribution", phone: [{ now: "Jackpot Rebate", place: PHONE_POPUPS }] },
        { now: "Third-party Jackpot Payouts", after: "Jackpot Payout Amount", phone: [{ now: "Jackpot Payout", place: PHONE_POPUPS }] },
        { now: "Winning and Losing Amount", after: "Win/Loss Amount", phone: [{ now: "Actual Win/Loss", place: PHONE_CARD }] },
        { now: "Third-party Game Rebates", after: "Game Rebates", phone: [{ now: "Third-party game rebate", place: PHONE_POPUPS }] },
        { now: "Stake", after: "Bet Amount", sheet: "B234" },
        FUND_TAB,
      ],
    },
    {
      no: "8.3",
      title: "資金報表（Fund Reports）",
      unseen: ["匯出檔的檔名也會變：Fund Reports"],
      words: [
        { now: "Recharge Amount", after: "Deposit Amount" },
        { now: "Admin top-up", after: "Manual Credit", phone: [{ now: "Admin top-up", place: PHONE_POPUPS, fileNo: "16.1" }] },
        { now: "Admin deduction", after: "Manual Debit" },
        { now: "Event amount", after: "Promotion Amount" },
        { now: "packet amount", after: "Bonus Packet Amount" },
        { now: "Recharge discount/fee", after: "Deposit Bonus/Commission", phone: [{ now: "Recharge discount/handling fee", place: PHONE_POPUPS }] },
        FUND_TAB,
      ],
    },
  ],
}

/** 要改的字：會員報表 */
// prettier-ignore
export const PORTAL_WORDS_PLAYER_REPORT: PortalWordPage = {
  no: "9",
  title: "會員報表",
  change: "R13 · Player Report",
  summary: "",
  crumbNow: "Player Report",
  crumb: "Home > Player Report",
  blocks: [
    {
      no: "9.1",
      title: "體育報表（Sports）",
      lead: "手機版的卡片、明細、總計，也要一欄拆成兩欄、兩個字合成一個。",
      unseen: ["匯出檔欄數不變，只換字。Bonus 還是兩欄：Promotion Amount、Bonus Packet Amount"],
      unseenWords: [
        { now: "Event amount", after: "Promotion Amount" },
        { now: "packet amount", after: "Bonus Packet Amount" },
      ],
      words: [
        { now: "Recharge amount/Withdrawal amount", after: "Deposit Amount\nWithdrawal Amount", more: "一欄拆成兩欄。匯出檔本來就是兩欄，只換字" },
        { now: "Bet(Calculate By Bet Time)", after: "Betting Activity (by Bet Time)", look: "title", phone: [{ now: "Betting Area (by time of bet)", place: PHONE_POPUPS }] },
        { now: "Number of Bets", after: "Bets Placed/Count", phone: [{ now: "Bet Count", place: PHONE_POPUPS }] },
        { now: "Stake", after: "Stake Amount", phone: [{ now: "Bet Amount", place: `${PHONE_POPUPS}的投注區`, fileNo: "17.1" }] },
        { now: "Event amount/packet amount", after: "Bonus Amount", more: "兩個字合成一個。格子裡維持兩個金額，不加總" },
        { now: "Recharge discount/fee", after: "Deposit Adjustment" },
        { now: "Number of Valid Bets", after: "Valid Bets" },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Number of Bets（已結算區）", after: "Settled Bets/Count", fileNo: "15.7" },
        { now: "Bet Amount (Bet Area)", after: "Stake Amount (Bet Area)" },
        { now: "Win/Lose (no rebate)", after: "Member Win/Loss" },
        { now: "Profit/Loss", after: "Member Win/Loss", phone: [{ now: "Actual Win/Loss (Excl. Rebate)", place: "手機版總計" }] },
      ],
    },
    {
      no: "9.2",
      title: "第三方遊戲報表（3rd Party Games）",
      words: [
        { now: "Number of Bets", after: "Bets Placed" },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Jackpot Rebate", after: "Jackpot Contribution" },
        { now: "Jackpot Payout", after: "Jackpot Payout Amount" },
        { now: "Actual Win/Loss", after: "Win/Loss Amount", phone: [{ now: "Winning and Losing Amount", place: PHONE_POPUPS }] },
        { now: "Rebate Amount", after: "Player Rebate Amount", phone: [{ now: "Rebate Amount", place: PHONE_POPUPS }] },
        { now: "Stake", after: "Bet Amount", sheet: "B234" },
      ],
    },
  ],
}

/** 佣金報表四個頁籤的字，兩節共用 */
// prettier-ignore
const COMMISSION_TABS: PortalWord[] = [
  { now: "Neg. profit report", after: "GGR Commission Report", look: "tab" },
  { now: "Turnover report", after: "Turnover Commission Report", look: "tab" },
  { now: "Neg. profit plan", after: "GGR Commission Plan", look: "tab" },
  { now: "Turnover plan", after: "Turnover Commission Plan", look: "tab" },
]

/** 要改的字：佣金報表 */
// prettier-ignore
export const PORTAL_WORDS_COMMISSION: PortalWordPage = {
  no: "13",
  title: "佣金報表",
  change: "R21 · Commission Report",
  summary: "大代理登入才看得到。佣金提現頁整頁不動。",
  crumbNow: "Commission Report",
  crumb: "Home > Commission Report > [tab name]",
  blocks: [
    {
      no: "13.1",
      title: "流水佣金報表與負盈利佣金報表",
      lead: "佣金提現頁測的時候看這九個字還是舊的：Agent Account、Amount after transaction、Time、Transaction Amount、Order Number、Note、Payment method、Withdrawal record、Please select type。",
      note: "Turnover Commission Report",
      unseen: ["GGR Commission Report 也照這樣改，只有第四欄是 GGR，不是 Valid Bet Amount"],
      crumb: "Home > Commission Report > Turnover Commission Report",
      words: [
        ...COMMISSION_TABS,
        { now: "Time", after: "Settlement Time" },
        { now: "Total Valid Bet", after: "Valid Bet Amount" },
        { now: "Final settlement", after: "Final Settlement" },
        { now: "Action", after: "Manage", fileNo: "15.2" },
      ],
    },
    {
      no: "13.2",
      title: "負盈利佣金方案與流水佣金方案",
      note: "GGR Commission Plan",
      unseen: ["Turnover Commission Plan 也照這樣改"],
      crumb: "Home > Commission Report > GGR Commission Plan",
      words: [
        ...COMMISSION_TABS,
        { now: "Created Time", after: "Date Created" },
        { now: "Main agent who is using this program", after: "Agents Using This Plan" },
        { now: "Action", after: "Manage", fileNo: "15.11" },
      ],
    },
  ],
}

/** 要改的字：投注記錄 */
// prettier-ignore
export const PORTAL_WORDS_BET: PortalWordPage = {
  no: "14",
  title: "投注記錄",
  change: "R22 · Bet Record",
  summary: "投注站投注記錄頁的字也照這一章改，第一個頁籤叫 Betting Station Bet Record。麵包屑不跟頁籤走，只有 Home > Betting Station Bet Record。",
  crumbNow: "Bet Record",
  crumb: "Home > Bet Record > Sports",
  blocks: [
    {
      no: "14.1",
      title: "近期注單（Sports）",
      lead: "手機版明細的 Stake/Bet Amount 也要合成一個字。\n投注站投注記錄頁的近期注單沒有 Action 欄，也沒有串關明細。",
      mores: ["匯出檔也要寫 Win/Loss，不能只剩 Win[[17.1#Profit]]"],
      sames: ["串關明細彈窗的 Win/Lose 與 Win Amount 不變"],
      contents: ["**Bet Amount** 的兩個數字：會員輸入的、實際下注的"],
      wordContents: ["**Bet Type**：篩選的是球種，表格的是單式或串關"],
      words: [
        { now: "Type", after: "Bet Type" },
        { now: "All", after: "All Types", look: "hint" },
        { now: "Order Number", after: "Order No.", fileNo: "16.3" },
        { now: "All Settlement Status", after: "All Status", look: "hint" },
        { now: "HomeTeam Name", after: "Home Team", look: "hint" },
        { now: "AwayTeam Name", after: "Away Team", look: "hint" },
        { now: "League Name", after: "League", look: "hint" },
        { now: "Member", after: "Username" },
        { now: "Order No", after: "Order No.", fileNo: "15.12", phone: [{ now: "Order No", place: PHONE_CARD, fileNo: "15.8" }] },
        { now: "Order Time", after: "Bet Time" },
        { now: "Detail", after: "Bet Detail" },
        { now: "Stake/Bet Amount", after: "Bet Amount", more: "兩個字合成一個。格子裡維持兩行、每行兩個金額" },
        { now: "Profit/Loss", after: "Win/Loss", code: "欄名是 Profit 與 Loss 兩筆拼起來的，改 Profit 那一筆[[15.12#Profit]]", phone: [{ now: "Win/Lose" }] },
        { now: "Remark", after: "Remarks", phone: [{ now: "Note" }] },
        { now: "Rebate Amount", after: "Player Rebate Amount", phone: [{ now: "Rebate Amount", place: PHONE_POPUPS }] },
        { now: "Action", after: "Manage", fileNo: "15.11" },
      ],
    },
    {
      no: "14.2",
      title: "三方投注記錄（3rd Party Games）",
      crumb: "Home > Bet Record > 3rd Party Games",
      mores: ["手機版卡片的 Bet Amount 改放投注金額，現在放成有效投注；投注站投注記錄也一樣"],
      words: [
        { now: "Type", after: "Bet Type" },
        { now: "Please select type", after: "All Types", look: "hint" },
        { now: "Game selection", after: "Game" },
        { now: "Please select a game", after: "All Games", look: "hint" },
        { now: "All", after: "All Status", look: "hint", fileNo: "17.1" },
        { now: "Order Number", after: "Order No.", fileNo: "16.3", phone: [{ now: "Order No", place: PHONE_CARD, fileNo: "15.8" }] },
        { now: "Stake", after: "Bet Amount", sheet: "B231", phone: [{ now: "Stake", place: PHONE_CARD, sheet: "B234" }] },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Jackpot", after: "Jackpot Amount", code: "現在寫死在程式裡，要改成從語系檔拿", phone: [{ now: "Jackpot" }] },
        { now: "Jackpot Bonus", after: "Jackpot Bonus Amount", code: "現在寫死在程式裡，要改成從語系檔拿", phone: [{ now: "Jackpot Bonus" }] },
        { now: "Rebate Amount", after: "Player Rebate Amount" },
        { now: "Update time", after: "Settled Time" },
        { now: "Profit/Loss", after: "Win/Loss", phone: [{ now: "Win Amount", place: PHONE_CARD }] },
      ],
    },
  ],
}
