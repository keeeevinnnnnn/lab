import type { PortalWordPage } from "./types"

/** 要改的字：投注站報表 */
// prettier-ignore
export const PORTAL_WORDS_STATION: PortalWordPage = {
  no: "7",
  title: "投注站報表",
  change: "R11 · Station Report",
  summary: "日報表的頁籤、篩選與欄名。",
  crumbNow: "Station Report",
  crumb: "Home > Station Report",
  blocks: [
    {
      no: "7.1",
      title: "日報表",
      words: [
        { now: "DailyReport", after: "Daily Report", look: "tab", note: "運營另外要求修正頁籤的版面，不在這份" },
        { now: "Last weed", after: "Last Week", look: "button", note: "日期篩選的快捷鈕" },
        { now: "Number of agents", after: "Agents" },
        { now: "Valid bet", after: "Valid Bet" },
        { now: "Manual deposit", after: "Manual Deposit" },
        { now: "Withdrawal", after: "Withdrawals", note: "運營看到的舊字：Dispensing" },
        { now: "Gross profit", after: "Gross Profit" },
        { now: "Add Member", after: "New Members" },
        { now: "Active member", after: "Active Members" },
        { now: "SPORT/ThirdBalance/LockingQuota", after: "Balance Summary", note: "**不只換字**：現在是五個字拼起來的，要換成一個新的字，畫面與匯出檔兩處都要改" },
      ],
    },
  ],
}

/** 要改的字：代理報表 */
// prettier-ignore
export const PORTAL_WORDS_AGENT_REPORT: PortalWordPage = {
  no: "8",
  title: "代理報表",
  change: "R12 · Agent Performance Report",
  summary: "三個頁籤：體育報表、第三方遊戲報表、資金報表。手機版的明細與總計用的是另一批字，要一起換[[2.5]]。",
  crumbNow: "Agent Report",
  crumb: "Home > Agent Performance Report",
  blocks: [
    {
      no: "8.1",
      title: "體育報表（Sports）",
      words: [
        { now: "Number of bets", after: "Bets Placed" },
        { now: "Stake", after: "Stake Amount", note: "同一張表的已結算區本來就有一欄叫 Stake Amount，改完會有兩欄同名" },
        { now: "Number of Bets", after: "Single Bets", note: "這一欄是已結算的注單數，不是單注。運營看到的舊字：Bet on the singular" },
        { now: "Number of valid bets", after: "Valid Bets" },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Member Win/Loss (excl. rebate)", after: "Member Win/Loss", note: "新字少了「不含返水」，跟旁邊含返水的那一欄分不出來。運營看到的舊字：Members win or lose (excluding water refund)" },
        { now: "Actual Win/Loss (incl. rebate)", after: "Actual Win/Loss", note: "新字少了「含返水」，跟旁邊不含返水的那一欄分不出來。運營看到的舊字：Actual wins or losses (including retreats)" },
      ],
    },
    {
      no: "8.2",
      title: "第三方遊戲報表（3rd Party Games）",
      words: [
        { now: "Membership Number", after: "Member ID", note: "格子裡是會員人數，不是會員 ID" },
        { now: "Bet Count", after: "Transactions/Count", note: "運營看到的舊字：Number of Pens" },
        { now: "Third-party Jackpot Contribution", after: "Jackpot Withdrawal Amount", note: "這一欄是從投注預抽進獎池的金額，不是提款。運營看到的舊字：Third-party Jackpot Withdrawing Amounts" },
        { now: "Third-party Jackpot Payouts", after: "Jackpot Payout Amount" },
        { now: "Winning and Losing Amount", after: "Win/Loss Amount", note: "會員報表的手機明細、投注記錄的總計也會一起變" },
        { now: "Third-party Game Rebates", after: "Game Rebates" },
      ],
    },
    {
      no: "8.3",
      title: "資金報表（Fund Reports）",
      words: [
        { now: "Recharge Amount", after: "Deposit Amount" },
        { now: "Admin top-up", after: "Manual Credit", note: "運營看到的舊字：Add money in the background" },
        { now: "Admin deduction", after: "Manual Debit", note: "運營看到的舊字：Deduction of money in the background" },
        { now: "Event amount", after: "Promotion Amount", note: "會員報表要把活動金額與紅包金額合成一個字，要分開" },
        { now: "packet amount", after: "Bonus Packet Amount", note: "會員報表要把活動金額與紅包金額合成一個字，要分開" },
        { now: "Recharge discount/fee", after: "Deposit Bonus/Commission", note: "運營看到的舊字：Top-up discounts/commissions" },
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
  summary: "兩個頁籤：體育報表、第三方遊戲報表。體育報表再分投注區（按投注時間）與已結算區（按結算時間）。手機版的明細與總計用的是另一批字，要一起換[[2.5]]。",
  crumbNow: "Player Report",
  crumb: "Home > Player Report",
  blocks: [
    {
      no: "9.1",
      title: "體育報表：投注區（按投注時間）",
      words: [
        { now: "Recharge amount/Withdrawal amount", after: "Deposit Amount\nWithdrawal Amount", note: "**不只換字**：一欄拆成兩欄" },
        { now: "Bet(Calculate By Bet Time)", after: "Betting Activity (by Bet Time)", look: "title", note: "這一區的分組標題" },
        { now: "Number of Bets", after: "Bets Placed/Count" },
        { now: "Stake", after: "Stake Amount" },
        { now: "Event amount/packet amount", after: "Bonus Amount", note: "**不只換字**：現在是兩個字拼起來的。格子裡仍是兩個金額，要不要加總運營沒寫" },
        { now: "Recharge discount/fee", after: "Deposit Adjustment", note: "代理報表的同一欄叫 Deposit Bonus/Commission" },
      ],
    },
    {
      no: "9.2",
      title: "體育報表：已結算區（按結算時間）",
      words: [
        { now: "Number of Valid Bets", after: "Valid Bets" },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Number of Bets", after: "Settled Bets/Count" },
      ],
    },
    {
      no: "9.3",
      title: "第三方遊戲報表（3rd Party Games）",
      words: [
        { now: "Number of Bets", after: "Bets Placed", note: "體育報表頁籤同一個字要改成 Bets Placed/Count，要分開" },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Actual Win/Loss", after: "Win/Loss Amount", note: "代理報表的第三方遊戲報表頁籤，手機卡片也會一起變" },
      ],
    },
  ],
}

/** 要改的字：佣金報表 */
// prettier-ignore
export const PORTAL_WORDS_COMMISSION: PortalWordPage = {
  no: "13",
  title: "佣金報表",
  change: "R21 · Commission Report",
  summary: "四個頁籤：兩張報表、兩張方案。佣金提現頁（R23）運營寫明不做任何改動，跟它共用的字要拆開才不會跟著變[[2.4]]。",
  crumbNow: "Commission Report",
  crumb: "Home > Commission Report > [tab name]",
  blocks: [
    {
      no: "13.1",
      title: "頁籤名稱",
      lead: "運營標的是「可選」，改不改還沒定。",
      words: [
        { now: "Neg. profit report", after: "GGR Commission Report", look: "tab" },
        { now: "Turnover report", after: "Turnover Commission Report", look: "tab" },
        { now: "Neg. profit plan", after: "GGR Commission Plan", look: "tab" },
        { now: "Turnover plan", after: "Turnover Commission Plan", look: "tab" },
      ],
    },
    {
      no: "13.2",
      title: "兩張報表",
      words: [
        { now: "Time", after: "Settlement Time", note: "改的是表格的欄名，運營的參考圖框的是表頭。這一頁上方的篩選也有一個 Time，跟直屬會員管理、會員報表、資金明細、佣金提現的時間篩選是同一個字，要分開，不跟著變" },
        { now: "Total Valid Bet", after: "Valid Bet Amount", note: "只有流水報表有這一欄" },
        { now: "Final settlement", after: "Final Settlement" },
        { now: "Action", after: "Manage" },
      ],
    },
    {
      no: "13.3",
      title: "兩張方案",
      words: [
        { now: "Created Time", after: "Date Created" },
        { now: "Main agent who is using this program", after: "Agents Using This Plan" },
        { now: "Action", after: "Manage" },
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
  summary: "兩個頁籤：近期注單（Sports）、三方投注記錄（3rd Party Games）。投注站投注記錄頁（Betting Station bet record）用的是同一批字，會全部一起變。",
  crumbNow: "Bet Record",
  crumb: "Home > Bet Record > Sports",
  blocks: [
    {
      no: "14.1",
      title: "近期注單：篩選",
      words: [
        { now: "Type", after: "Bet Type" },
        { now: "All", after: "All Types", look: "hint", note: "很多地方的「全部」共用這個字，要分開" },
        { now: "All Settlement Status", after: "All Status", look: "hint" },
        { now: "HomeTeam Name", after: "Home Team", look: "hint" },
        { now: "AwayTeam Name", after: "Away Team", look: "hint" },
        { now: "League Name", after: "League", look: "hint" },
      ],
    },
    {
      no: "14.2",
      title: "近期注單：列表",
      words: [
        { now: "Member", after: "Username" },
        { now: "Order Time", after: "Bet Time", note: "三方投注記錄的列表與手機明細也會一起變" },
        { now: "Detail", after: "Bet Detail", note: "串關明細彈窗也會一起變" },
        { now: "Stake/Bet Amount", after: "Bet Amount", note: "**不只換字**：現在是兩個字拼起來的。格子裡也是兩個金額：會員輸入的、實際下注的總額" },
        { now: "Profit/Loss", after: "Win/Loss" },
        { now: "Rebate Amount", after: "Player Rebate Amount", note: "會員報表的手機明細也會一起變" },
        { now: "Action", after: "Manage" },
      ],
    },
    {
      no: "14.3",
      title: "三方投注記錄：篩選",
      crumb: "Home > Bet Record > 3rd Party Games",
      words: [
        { now: "Type", after: "Bet Type" },
        { now: "Please select type", after: "All Types", look: "hint" },
        { now: "Game selection", after: "Game" },
        { now: "Please select a game", after: "All Games", look: "hint" },
        { now: "Please select settlement status", after: "All Status", look: "hint", note: "運營看到的舊字：All" },
      ],
    },
    {
      no: "14.4",
      title: "三方投注記錄：列表",
      crumb: "Home > Bet Record > 3rd Party Games",
      words: [
        { now: "Order Number", after: "Order No.", note: "投注站兌換記錄的訂單號篩選也會一起變。佣金提現用同一個字，要分開，不跟著變" },
        { now: "Stake", after: "Bet Amount", note: "兩張報表的手機明細用同一類的字，那邊要改成 Stake Amount，要分開" },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Jackpot", after: "Jackpot Amount", note: "**不只換字**：這個字現在直接寫死在程式裡，切語言也不會變" },
        { now: "Jackpot Bonus", after: "Jackpot Bonus Amount", note: "**不只換字**：這個字現在直接寫死在程式裡，切語言也不會變" },
        { now: "Update time", after: "Settled Time", note: "格子裡是這筆注單最後更新的時間，不是結算時間" },
        { now: "Profit/Loss", after: "Win/Loss" },
      ],
    },
  ],
}
