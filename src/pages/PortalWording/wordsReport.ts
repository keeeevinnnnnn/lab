import type { PortalWordPage } from "./types"
import { PORTAL_ACTION_ALSO } from "./wordsAccount"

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
  summary: "投注站登入才看得到這一頁。手機版沒有內容，只有頁名與頁籤。",
  crumbNow: "Station Report",
  crumb: "Home > Station Report",
  blocks: [
    {
      no: "7.1",
      title: "日報表",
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
        { now: "SPORT/ThirdBalance/LockingQuota", after: "Balance Summary", more: "五個字合成一個，匯出檔也是。格子裡照舊三個數字：體育、三方、鎖定的額度" },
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
      decided: [
        "手機版卡片的兩個投注金額，運營沒有寫到，改成 Stake Amount 加原本的括號[[19.3#37|第 37 條]]",
        "匯出檔有兩欄都叫 Stake Amount，不另外取名：前一欄是投注金額，後一欄是已結算的投注金額[[19.1#2|第 2 條]]",
        "Number of Bets 改叫 Single Bets，裡面是所有已結算的注單筆數，不是單注[[19.1#5|第 5 條]]",
        "兩欄輸贏的括號拿掉：Member Win/Loss 不含返水，Actual Win/Loss 含返水，同一列兩個數字會不一樣[[19.1#6|第 6 條]]",
      ],
      words: [
        { now: "Number of bets", after: "Bets Placed", phone: [{ now: "Bet Count", place: PHONE_POPUPS }] },
        { now: "Stake", after: "Stake Amount", phone: [{ now: "Bet Amount", place: `${PHONE_POPUPS}的投注區`, fileNo: "17.1" }], also: "會員報表[[9.1#Stake]]" },
        { now: "Number of Bets", after: "Single Bets", phone: [{ now: "Number of Bets", place: PHONE_POPUPS, fileNo: "17.1" }] },
        { now: "Number of valid bets", after: "Valid Bets", phone: [{ now: "Number of Valid Bets", place: "手機版總計" }] },
        { now: "Valid bet amount", after: "Valid Bet Amount", also: "會員報表、投注記錄與投注站投注記錄、出款彈窗" },
        { now: "Member Win/Loss (excl. rebate)", after: "Member Win/Loss", phone: [{ now: "Win/Lose (no rebate)", place: "手機版卡片、明細與總計" }] },
        { now: "Actual Win/Loss (incl. rebate)", after: "Actual Win/Loss", phone: [{ now: "Actual result (incl. rebate)", place: PHONE_POPUPS }] },
        { now: "Betting Area (by time of bet)", after: "Betting Activity (by Bet Time)", look: "title", also: "會員報表的手機版明細與總計[[9.1#Bet(Calculate By Bet Time)]]" },
        { now: "Bet Amount", after: "Stake Amount", fileNo: "16.3" },
        { now: "Bet Amount (Bet Area)", after: "Stake Amount (Bet Area)", also: "會員報表的手機版卡片" },
        { now: "Bet Amount (Settled Area)", after: "Stake Amount (Settled Area)" },
      ],
    },
    {
      no: "8.2",
      title: "第三方遊戲報表（3rd Party Games）",
      decided: [
        "Membership Number 改叫 Member ID，裡面是下注的會員人數，不是會員編號[[19.1#4|第 4 條]]",
        "Third-party Jackpot Contribution 改叫 Jackpot Withdrawal Amount，裡面是從每筆投注預抽進獎池的金額，不是有人提款[[19.1#3|第 3 條]]",
      ],
      words: [
        { now: "Membership Number", after: "Member ID" },
        { now: "Bet Count", after: "Transactions/Count" },
        { now: "Third-party Jackpot Contribution", after: "Jackpot Withdrawal Amount", phone: [{ now: "Jackpot Rebate", place: PHONE_POPUPS }] },
        { now: "Third-party Jackpot Payouts", after: "Jackpot Payout Amount", phone: [{ now: "Jackpot Payout", place: PHONE_POPUPS }] },
        { now: "Winning and Losing Amount", after: "Win/Loss Amount", phone: [{ now: "Actual Win/Loss", place: PHONE_CARD }], also: "會員報表的手機版明細與總計、投注記錄與投注站投注記錄的總計" },
        { now: "Third-party Game Rebates", after: "Game Rebates", phone: [{ now: "Third-party game rebate", place: PHONE_POPUPS }] },
        { now: "Stake", after: "Bet Amount", sheet: "B234", also: "會員報表第三方遊戲報表的手機版明細與總計、三方投注記錄的手機版卡片" },
      ],
    },
    {
      no: "8.3",
      title: "資金報表（Funds Report）",
      words: [
        { now: "Recharge Amount", after: "Deposit Amount", also: "代理與會員的充值彈窗、充值表單" },
        { now: "Admin top-up", after: "Manual Credit", phone: [{ now: "Admin top-up", place: PHONE_POPUPS, fileNo: "16.1" }] },
        { now: "Admin deduction", after: "Manual Debit" },
        { now: "Event amount", after: "Promotion Amount" },
        { now: "packet amount", after: "Bonus Packet Amount" },
        { now: "Recharge discount/fee", after: "Deposit Bonus/Commission", phone: [{ now: "Recharge discount/handling fee", place: PHONE_POPUPS }] },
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
      decided: [
        "匯出檔的活動金額與紅包金額本來就是兩欄，維持兩欄，寫 Promotion Amount、Bonus Packet Amount[[19.3#43|第 43 條]]",
        "手機版的輸贏跟著代理報表變成 Member Win/Loss。電腦版的 Profit/Loss 與手機版總計的 Actual Win/Loss (Excl. Rebate) 維持原樣[[19.2#32|第 32 條]]",
      ],
      words: [
        { now: "Recharge amount/Withdrawal amount", after: "Deposit Amount\nWithdrawal Amount", more: "一欄拆成兩欄，手機版的卡片、明細、總計也要拆。匯出檔本來就是兩欄，只換字", also: "出款彈窗的 Withdrawal amount" },
        { now: "Bet(Calculate By Bet Time)", after: "Betting Activity (by Bet Time)", look: "title", phone: [{ now: "Betting Area (by time of bet)", place: PHONE_POPUPS }] },
        { now: "Number of Bets", after: "Bets Placed/Count", phone: [{ now: "Bet Count", place: PHONE_POPUPS }] },
        { now: "Stake", after: "Stake Amount", phone: [{ now: "Bet Amount", place: `${PHONE_POPUPS}的投注區`, fileNo: "17.1" }], also: "代理報表[[8.1#Stake]]" },
        { now: "Event amount/packet amount", after: "Bonus Amount", more: "兩個字合成一個，手機版的卡片、明細、總計也是。格子裡維持兩個金額，不加總" },
        { now: "Recharge discount/fee", after: "Deposit Adjustment" },
        { now: "Number of Valid Bets", after: "Valid Bets", also: "代理報表的手機版總計" },
        { now: "Valid bet amount", after: "Valid Bet Amount", also: "代理報表、投注記錄與投注站投注記錄、出款彈窗" },
        { now: "Number of Bets（已結算區）", after: "Settled Bets/Count" },
        { now: "Bet Amount (Bet Area)", after: "Stake Amount (Bet Area)", also: "代理報表的手機版卡片" },
        { now: "Win/Lose (no rebate)", after: "Member Win/Loss", also: "代理報表的手機版卡片、明細與總計[[8.1#Member Win/Loss (excl. rebate)]]" },
      ],
    },
    {
      no: "9.2",
      title: "第三方遊戲報表（3rd Party Games）",
      decided: [
        "返水金額跟投注記錄一起改成 Player Rebate Amount，同一種返水只有一個名字[[19.3#44|第 44 條]]",
        "運營沒有寫到這一頁的 Jackpot Rebate。它跟代理報表用的是同一筆字，一起改叫 Jackpot Withdrawal Amount[[19.1#3|第 3 條]]",
      ],
      words: [
        { now: "Number of Bets", after: "Bets Placed" },
        { now: "Valid bet amount", after: "Valid Bet Amount", also: "代理報表、投注記錄與投注站投注記錄、出款彈窗" },
        { now: "Jackpot Rebate", after: "Jackpot Withdrawal Amount", also: "代理報表第三方遊戲報表的手機版[[8.2#Third-party Jackpot Contribution]]" },
        { now: "Jackpot Payout", after: "Jackpot Payout Amount", also: "代理報表第三方遊戲報表的手機版[[8.2#Third-party Jackpot Payouts]]" },
        { now: "Actual Win/Loss", after: "Win/Loss Amount", phone: [{ now: "Winning and Losing Amount", place: PHONE_POPUPS }], also: "代理報表第三方遊戲報表的手機版卡片" },
        { now: "Rebate Amount", after: "Player Rebate Amount", phone: [{ now: "Rebate Amount", place: PHONE_POPUPS }], also: "投注記錄與投注站投注記錄[[14.1#Rebate Amount]]" },
        { now: "Stake", after: "Bet Amount", sheet: "B234", also: "代理報表第三方遊戲報表的手機版明細與總計、三方投注記錄的手機版卡片" },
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
  summary: "四個頁籤：兩張報表、兩張方案。大代理登入才看得到這一頁。佣金提現頁（R23）運營寫明不做任何改動，跟它共用的字要拆開才不會跟著變[[19.2#29|第 29 條]]。",
  crumbNow: "Commission Report",
  crumb: "Home > Commission Report > [tab name]",
  blocks: [
    {
      no: "13.1",
      title: "頁籤名稱",
      words: [
        { now: "Neg. profit report", after: "GGR Commission Report", look: "tab", hold: "運營標的是「可選」，說要換再換[[19.2#18|第 18 條]]" },
        { now: "Turnover report", after: "Turnover Commission Report", look: "tab", hold: "運營標的是「可選」，說要換再換[[19.2#18|第 18 條]]" },
        { now: "Neg. profit plan", after: "GGR Commission Plan", look: "tab", hold: "運營標的是「可選」，說要換再換[[19.2#18|第 18 條]]" },
        { now: "Turnover plan", after: "Turnover Commission Plan", look: "tab", hold: "運營標的是「可選」，說要換再換[[19.2#18|第 18 條]]" },
      ],
    },
    {
      no: "13.2",
      title: "兩張報表",
      lead: "圖上畫的是流水報表。負盈利報表的第四欄是 GGR，不是 Total Valid Bet，其他一樣。",
      words: [
        { now: "Time", after: "Settlement Time" },
        { now: "Total Valid Bet", after: "Valid Bet Amount", also: "兩張報表的結算與查看彈窗" },
        { now: "Final settlement", after: "Final Settlement", also: "手機版卡片、兩張報表的結算與查看彈窗" },
        { now: "Action", after: "Manage", fileNo: "15.2", also: PORTAL_ACTION_ALSO },
      ],
    },
    {
      no: "13.3",
      title: "兩張方案",
      decided: ["運營在這裡也寫了 Time 改成 Settlement Time，但方案的列表沒有 Time 這一欄，先不改[[19.2#23|第 23 條]]"],
      words: [
        { now: "Created Time", after: "Date Created" },
        { now: "Main agent who is using this program", after: "Agents Using This Plan", also: "查看方案的彈窗、手機版卡片" },
        { now: "Action", after: "Manage", fileNo: "15.11", also: "近期注單的操作欄[[14.1#Action]]" },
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
  summary: "兩個頁籤，一個頁籤一節。\n投注站投注記錄頁（Betting Station Bet Record）是同一套畫面的另一份，這一章的字兩頁都要改。那一頁有三處不同：第一個頁籤叫 Betting Station Bet Record、近期注單沒有 Action 欄、沒有串關明細。",
  crumbNow: "Bet Record",
  crumb: "Home > Bet Record > Sports",
  blocks: [
    {
      no: "14.1",
      title: "近期注單（Sports）",
      decided: [
        "手機版明細的主客隊記號，現在寫死成中文 [主]、[客]，換成電腦版已經有的 H、A[[19.2#26|第 26 條]]",
        "篩選與表格各有一個 Bet Type，不另外取名：篩選選的是球種，表格是單式或串關[[19.1#2|第 2 條]]",
      ],
      words: [
        { now: "Type", after: "Bet Type" },
        { now: "All", after: "All Types", look: "hint" },
        { now: "Order Number", after: "Order No.", fileNo: "16.3", also: "輸入框的提示文字、手機版明細、三方投注記錄[[14.2#Order Number]]、投注站兌換記錄的篩選，各處都要換過去" },
        { now: "All Settlement Status", after: "All Status", look: "hint" },
        { now: "HomeTeam Name", after: "Home Team", look: "hint", also: "篩選的名稱" },
        { now: "AwayTeam Name", after: "Away Team", look: "hint", also: "篩選的名稱" },
        { now: "League Name", after: "League", look: "hint", also: "篩選的名稱" },
        { now: "Member", after: "Username" },
        { now: "Order No", after: "Order No.", fileNo: "15.12", phone: [{ now: "Order No", place: PHONE_CARD, fileNo: "15.8" }] },
        { now: "Order Time", after: "Bet Time", also: "手機版卡片與明細、三方投注記錄的手機版明細" },
        { now: "Detail", after: "Bet Detail", also: "串關明細彈窗" },
        { now: "Stake/Bet Amount", after: "Bet Amount", more: "兩個字合成一個，手機版明細也是。格子裡維持兩行、每行兩個金額" },
        { now: "Profit/Loss", after: "Win/Loss", more: "欄名是 Profit 與 Loss 兩筆拼起來的，改 Profit 那一筆[[15.12#Profit]]", phone: [{ now: "Win/Lose" }] },
        { now: "Remark", after: "Remarks", phone: [{ now: "Note" }], also: "充值記錄的列表與匯出檔、實名驗證表單" },
        { now: "Rebate Amount", after: "Player Rebate Amount", phone: [{ now: "Rebate Amount", place: PHONE_POPUPS }], also: "三方投注記錄[[14.2#Rebate Amount]]、會員報表的第三方遊戲報表[[9.2#Rebate Amount]]" },
        { now: "Action", after: "Manage", fileNo: "15.11", also: "佣金報表兩張方案的操作欄[[13.3#Action]]" },
      ],
    },
    {
      no: "14.2",
      title: "三方投注記錄（3rd Party Games）",
      crumb: "Home > Bet Record > 3rd Party Games",
      decided: [
        "返水金額跟近期注單一起改成 Player Rebate Amount[[19.3#44|第 44 條]]",
        "Update time 改叫 Settled Time，裡面是注單最後更新的時間，不一定是結算的時間[[19.1#7|第 7 條]]",
      ],
      words: [
        { now: "Type", after: "Bet Type" },
        { now: "Please select type", after: "All Types", look: "hint", also: "打開下拉的第一個選項 All[[17.1#All → All Types|All]]" },
        { now: "Game selection", after: "Game" },
        { now: "Please select a game", after: "All Games", look: "hint" },
        { now: "All", after: "All Status", look: "hint", fileNo: "17.1" },
        { now: "Order Number", after: "Order No.", fileNo: "16.3", phone: [{ now: "Order No", place: PHONE_CARD, fileNo: "15.8" }], also: "輸入框的提示文字、手機版明細、近期注單與投注站兌換記錄的篩選，各處都要換過去" },
        { now: "Stake", after: "Bet Amount", sheet: "B231", phone: [{ now: "Stake", place: PHONE_CARD, sheet: "B234" }] },
        { now: "Valid bet amount", after: "Valid Bet Amount", also: "近期注單的手機版與總計、代理報表、會員報表、出款彈窗" },
        { now: "Jackpot", after: "Jackpot Amount", more: "現在寫死在程式裡，手機版明細也有一份，要改成從語系檔拿" },
        { now: "Jackpot Bonus", after: "Jackpot Bonus Amount", more: "現在寫死在程式裡，手機版明細也有一份，要改成從語系檔拿" },
        { now: "Rebate Amount", after: "Player Rebate Amount", also: "近期注單[[14.1#Rebate Amount]]、會員報表的第三方遊戲報表[[9.2#Rebate Amount]]" },
        { now: "Update time", after: "Settled Time" },
        { now: "Profit/Loss", after: "Win/Loss", phone: [{ now: "Win Amount", place: PHONE_CARD }], also: "近期注單的手機版卡片" },
      ],
    },
  ],
}
