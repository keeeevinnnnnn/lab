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
  summary: "三個頁籤，一個頁籤一節。頁籤的字不改。",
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
      phoneWords: [
        { now: "Bet Count", after: "Bets Placed", fileNo: "16.3" },
        { now: "Bet Amount", after: "Stake Amount", fileNo: "16.3" },
        { now: "Number of Bets", after: "Single Bets", fileNo: "17.1" },
        { now: "Win/Lose (no rebate)", after: "Member Win/Loss", fileNo: "16.1" },
        { now: "Actual result (incl. rebate)", after: "Actual Win/Loss", fileNo: "16.1" },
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
      phoneWords: [
        { now: "Jackpot Rebate", after: "Jackpot Withdrawal Amount", fileNo: "15.6" },
        { now: "Jackpot Payout", after: "Jackpot Payout Amount", fileNo: "15.6" },
        { now: "Third-party game rebate", after: "Game Rebates", fileNo: "15.6" },
      ],
    },
    {
      no: "8.3",
      title: "資金報表（Funds Report）",
      words: [
        { now: "Recharge Amount", after: "Deposit Amount" },
        { now: "Admin top-up", after: "Manual Credit", note: "運營看到的舊字：Add money in the background" },
        { now: "Admin deduction", after: "Manual Debit", note: "運營看到的舊字：Deduction of money in the background" },
        { now: "Event amount", after: "Promotion Amount", note: "會員報表要把活動金額與紅包金額合成一個字，要分開" },
        { now: "packet amount", after: "Bonus Packet Amount", note: "會員報表要把活動金額與紅包金額合成一個字，要分開" },
        { now: "Recharge discount/fee", after: "Deposit Bonus/Commission", note: "運營看到的舊字：Top-up discounts/commissions" },
      ],
      phoneWords: [
        { now: "Admin top-up", after: "Manual Credit", fileNo: "16.1" },
        { now: "Recharge discount/handling fee", after: "Deposit Bonus/Commission", fileNo: "15.6" },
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
  summary: "兩個頁籤，一個頁籤一節。",
  crumbNow: "Player Report",
  crumb: "Home > Player Report",
  blocks: [
    {
      no: "9.1",
      title: "體育報表（Sports）",
      words: [
        { now: "Recharge amount/Withdrawal amount", after: "Deposit Amount\nWithdrawal Amount", note: "**不只換字**：一欄拆成兩欄" },
        { now: "Bet(Calculate By Bet Time)", after: "Betting Activity (by Bet Time)", look: "title", note: "投注區的分組標題" },
        { now: "Number of Bets", after: "Bets Placed/Count", note: "投注區，按投注時間算" },
        { now: "Stake", after: "Stake Amount" },
        { now: "Event amount/packet amount", after: "Bonus Amount", note: "**不只換字**：現在是兩個字拼起來的。格子裡維持兩個金額，不加總" },
        { now: "Recharge discount/fee", after: "Deposit Adjustment", note: "代理報表的同一欄叫 Deposit Bonus/Commission" },
        { now: "Number of Valid Bets", after: "Valid Bets" },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Number of Bets（已結算區）", after: "Settled Bets/Count", note: "已結算區，按結算時間算。跟投注區的 Number of Bets 是兩筆字，新字不一樣" },
      ],
      phoneWords: [
        { now: "Betting Area (by time of bet)", after: "Betting Activity (by Bet Time)", fileNo: "15.7" },
        { now: "Bet Count", after: "Bets Placed/Count", fileNo: "16.3" },
        { now: "Bet Amount", after: "Stake Amount", fileNo: "16.3" },
      ],
    },
    {
      no: "9.2",
      title: "第三方遊戲報表（3rd Party Games）",
      words: [
        { now: "Number of Bets", after: "Bets Placed", note: "體育報表頁籤同一個字要改成 Bets Placed/Count，要分開" },
        { now: "Valid bet amount", after: "Valid Bet Amount" },
        { now: "Actual Win/Loss", after: "Win/Loss Amount", note: "代理報表的第三方遊戲報表頁籤，手機卡片也會一起變" },
      ],
      phoneWords: [
        { now: "Winning and Losing Amount", after: "Win/Loss Amount", fileNo: "16.2" },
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
      lead: "運營標的是「可選」，這次先不換。下面是運營寫的新名字，運營說要換，再照這個改。",
      words: [
        { now: "Neg. profit report", after: "GGR Commission Report", look: "tab", note: "**這次不做**" },
        { now: "Turnover report", after: "Turnover Commission Report", look: "tab", note: "**這次不做**" },
        { now: "Neg. profit plan", after: "GGR Commission Plan", look: "tab", note: "**這次不做**" },
        { now: "Turnover plan", after: "Turnover Commission Plan", look: "tab", note: "**這次不做**" },
      ],
    },
    {
      no: "13.2",
      title: "兩張報表",
      words: [
        { now: "Time", after: "Settlement Time", note: "改的是表格的欄名，運營的參考圖框的是表頭。這一頁上方的篩選也有一個 Time，跟直屬會員管理、會員報表、資金明細、佣金提現的時間篩選是同一個字，要分開，不跟著變" },
        { now: "Total Valid Bet", after: "Valid Bet Amount", note: "只有流水報表有這一欄" },
        { now: "Final settlement", after: "Final Settlement" },
        { now: "Action", after: "Manage", fileNo: "15.2" },
      ],
    },
    {
      no: "13.3",
      title: "兩張方案",
      lead: "運營在這裡也寫了 Time 改成 Settlement Time，但方案的列表沒有 Time 這一欄，先不改。",
      words: [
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
  summary: "兩個頁籤，一個頁籤一節。投注站投注記錄頁（Betting Station bet record）用的是同一批字，會全部一起變。",
  crumbNow: "Bet Record",
  crumb: "Home > Bet Record > Sports",
  blocks: [
    {
      no: "14.1",
      title: "近期注單（Sports）",
      words: [
        { now: "Type", after: "Bet Type", note: "篩選的名稱" },
        { now: "All", after: "All Types", look: "hint", note: "很多地方的「全部」共用這個字，要分開" },
        { now: "All Settlement Status", after: "All Status", look: "hint" },
        { now: "HomeTeam Name", after: "Home Team", look: "hint" },
        { now: "AwayTeam Name", after: "Away Team", look: "hint" },
        { now: "League Name", after: "League", look: "hint" },
        { now: "Member", after: "Username" },
        { now: "Order Time", after: "Bet Time", note: "三方投注記錄的列表與手機明細也會一起變" },
        { now: "Detail", after: "Bet Detail", note: "串關明細彈窗也會一起變" },
        { now: "Stake/Bet Amount", after: "Bet Amount", note: "**不只換字**：現在是兩個字拼起來的。格子裡也是兩個金額：會員輸入的、實際下注的總額" },
        { now: "Profit/Loss", after: "Win/Loss", note: "電腦版的欄名是 Profit 與 Loss 兩筆拼起來的，要改的是清單裡 Profit 那一筆[[15.12#Profit]]" },
        { now: "Rebate Amount", after: "Player Rebate Amount", note: "會員報表的手機明細也會一起變" },
        { now: "Action", after: "Manage", fileNo: "15.11" },
      ],
    },
    {
      no: "14.2",
      title: "三方投注記錄（3rd Party Games）",
      crumb: "Home > Bet Record > 3rd Party Games",
      words: [
        { now: "Type", after: "Bet Type", note: "篩選的名稱" },
        { now: "Please select type", after: "All Types", look: "hint", note: "佣金提現的新增銀行卡用同一個字，要分開，不跟著變" },
        { now: "Game selection", after: "Game", note: "篩選的名稱" },
        { now: "Please select a game", after: "All Games", look: "hint" },
        { now: "Please select settlement status", after: "All Status", look: "hint", note: "運營看到的舊字：All" },
        { now: "Order Number", after: "Order No.", fileNo: "16.3", note: "篩選也用同一個字，投注站兌換記錄的訂單號篩選也會一起變。佣金提現用同一個字，要分開，不跟著變" },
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
