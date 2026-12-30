import { PORTAL_LOCAL_WORDS, type PortalLocalWord } from "./wordsLocal"
import type { SpecItem, SpecSection } from "@/components/SpecPage/types"

/** 一筆要改的字：檔案或試算表裡的名稱、更改前、更改後、備註 */
type PortalFileWord = [
  key: string,
  now: string,
  after: PortalLocalWord,
  note?: string,
]

type FileItemOptions = {
  /** 表格上方的一段話 */
  lead?: string
  /** 名稱是試算表的編號，要顯示；前端檔案的名稱只留在這份原始檔 */
  isSheet?: boolean
}

/**
 * 清單的一節：更改前、更改後、三種譯文、編號、備註。
 * 編號只有試算表的才放，整節都沒有備註就不放備註欄
 */
const toFileItem = (
  no: string,
  title: string,
  words: PortalFileWord[],
  { lead, isSheet = false }: FileItemOptions = {},
): SpecItem => {
  /** 這一節有沒有備註 */
  const hasNote = words.some(([, , , note]) => note)

  return {
    no,
    title,
    blocks: [
      ...(lead ? [{ type: "text" as const, text: lead }] : []),
      {
        type: "table",
        head: [
          "更改前",
          "更改後",
          "Filipino",
          "Cebuano",
          "Taglish",
          ...(isSheet ? ["編號"] : []),
          ...(hasNote ? ["備註"] : []),
        ],
        rows: words.map(([key, now, after, note = ""]) => ({
          cells: [
            now,
            after,
            ...PORTAL_LOCAL_WORDS[after],
            ...(isSheet ? [key] : []),
            ...(hasNote ? [note] : []),
          ],
        })),
      },
    ],
  }
}

/** 只改前端檔案就好的字，一頁一節 */
// prettier-ignore
const LOCAL_ITEMS: SpecItem[] = [
  toFileItem("16.1", "選單與頁名", [
    ["userInviteTitle", "Invitation Code Generator", "Invitation Codes"],
    ["delegateReport", "Agent Report", "Agent Performance Report"],
    ["funddetail", "Funds Details", "Transaction History"],
    ["cashQuotaReport", "Cash Balance Report", "Balance Ledger"],
  ], { lead: "七個選單裡，另外三個不在這裡：Station Transfer History 要改試算表[[17.1]]；Deposit Record 與 KYC 要先拆成兩筆[[2.4]]。" }),
  toFileItem("16.2", "直屬代理管理", [
    ["lowerVipNum", "Number of Players", "No. of Players"],
    ["lowerDlNum", "Number of Downline Agents", "Sub-Agents"],
    ["global.nation", "nation", "Country", "新增代理的表單也用這筆"],
    ["addTime", "Add Time", "Date Created", "代理的會員頁、子帳號管理的兩個頁籤也用這筆"],
    ["unlogin", "Not logged", "–", "從來沒登入過的人。代理的會員頁、會員列表也用這筆，運營只寫了代理列表"],
    ["operate", "Action", "Manage", "每一頁的操作欄都用這筆。實名驗證頁的那一欄之後要整個拿掉[[11.6#Action]]"],
    ["recharge", "Recharge", "Deposit", "手機明細的按鈕、充值彈窗的標題、充值頁的頁籤"],
    ["rechargeAmount", "Recharge Amount", "Deposit Amount", "會員的充值彈窗、充值表單、代理報表也用這筆"],
    ["global.changeStateTitle", "Change Status", "Change Account Status"],
    ["frozen", "Frozen", "Freeze", "代理列表、會員列表的狀態也用這筆。選項底下多的那行說明要另外動程式[[4.4]]"],
    ["deactivated", "Disabled", "Deactivated", "代理列表、會員列表、新增子帳號的狀態也用這筆。選項底下多的那行說明要另外動程式[[4.4]]"],
  ]),
  toFileItem("16.3", "直屬會員管理", [
    ["currentAmount", "Current Balance", "Balance", "代理的會員頁、個人中心也用這筆"],
    ["inviteCode", "Invitation Code", "Invite Code", "邀請碼管理也用這筆"],
    ["rechCount", "Count of Deposit/Withdrawal", "Deposits / Withdrawals"],
    ["rechMoney", "Total Deposit Amount", "Deposit Amount"],
    ["uwMoney", "Total Withdrawal", "Withdrawals", "等回覆[[15.3#2|第 2 題]]"],
    ["lastLoginIp", "Last Login IP", "Last IP", "電腦版的列表"],
    ["loginLastIp", "Last login IP", "Last IP", "手機版的明細"],
    ["regIp", "Register IP", "IP Address", "等回覆[[15.2#13|第 13 題]]"],
    ["isStatePass.verified", "verified", "Verified"],
    ["isStatePass.notCertified", "Not vertified", "Not Verified", "充值、提現、實名驗證三頁也用這筆"],
    ["plsEnterRechargeAmount", "Please enter the deposit amount", "Enter amount", "代理的充值彈窗也用這筆"],
  ]),
  toFileItem("16.4", "邀請碼管理", [
    ["regNum", "Number Registered", "Users Registered"],
    ["copyInviteLink", "Copy invite link", "Copy Link"],
    ["qr", "Qr code", "QR Code"],
  ]),
  toFileItem("16.5", "投注站報表", [
    ["dailyReportTitle", "DailyReport", "Daily Report"],
    ["lastWeek", "Last weed", "Last Week"],
    ["agentCount", "Number of agents", "Agents"],
    ["enableBet", "Valid bet", "Valid Bet"],
    ["handSaveMoney", "Manual deposit", "Manual Deposit"],
    ["withdrawCash", "Withdrawal", "Withdrawals"],
    ["maoLi", "Gross profit", "Gross Profit"],
    ["addMember", "Add Member", "New Members"],
    ["liveVip", "Active member", "Active Members"],
  ]),
  toFileItem("16.6", "代理報表", [
    ["numberOfBets", "Number of bets", "Bets Placed"],
    ["betOnTheSingular", "Number of Bets", "Single Bets", "等回覆[[15.2#7|第 7 題]]"],
    ["numberOfValidBets", "Number of valid bets", "Valid Bets"],
    ["validBetAmount", "Valid bet amount", "Valid Bet Amount", "會員報表、投注記錄、出款彈窗也用這筆"],
    ["mwol", "Member Win/Loss (excl. rebate)", "Member Win/Loss", "等回覆[[15.2#16|第 16 題]]"],
    ["awl", "Actual Win/Loss (incl. rebate)", "Actual Win/Loss", "等回覆[[15.2#16|第 16 題]]"],
    ["membershipNumber", "Membership Number", "Member ID", "等回覆[[15.2#6|第 6 題]]"],
    ["numberOfPens", "Bet Count", "Transactions/Count"],
    ["tpjwa", "Third-party Jackpot Contribution", "Jackpot Withdrawal Amount", "等回覆[[15.2#5|第 5 題]]"],
    ["jackpot", "Jackpot Rebate", "Jackpot Withdrawal Amount", "手機版明細。會員報表也用這筆，運營沒有寫到會員報表。等回覆[[15.2#5|第 5 題]]"],
    ["tpjp", "Third-party Jackpot Payouts", "Jackpot Payout Amount"],
    ["jackBonus", "Jackpot Payout", "Jackpot Payout Amount", "手機版明細。會員報表也用這筆，運營沒有寫到會員報表"],
    ["tpgr", "Third-party Game Rebates", "Game Rebates"],
    ["thirdGameRebate", "Third-party game rebate", "Game Rebates", "手機版明細"],
    ["amitb", "Admin top-up", "Manual Credit", "手機版明細是試算表的另一筆[[17.1#Admin top-up]]"],
    ["domitb", "Admin deduction", "Manual Debit"],
    ["tdc", "Recharge discount/fee", "Deposit Bonus/Commission", "等回覆[[15.3#3|第 3 題]]"],
    ["rechargeOfferFee", "Recharge discount/handling fee", "Deposit Bonus/Commission", "手機版明細。等回覆[[15.3#3|第 3 題]]"],
  ]),
  toFileItem("16.7", "會員報表", [
    ["betHeader", "Bet(Calculate By Bet Time)", "Betting Activity (by Bet Time)"],
    ["bettingArea", "Betting Area (by time of bet)", "Betting Activity (by Bet Time)", "手機版明細。代理報表的同一個標題也用這筆，運營沒有寫到代理報表"],
    ["favourable", "Recharge discount/fee", "Deposit Adjustment", "等回覆[[15.3#3|第 3 題]]"],
    ["sport.validBetNum", "Number of Valid Bets", "Valid Bets", "代理報表的手機版總計也用這筆"],
  ]),
  toFileItem("16.8", "資金明細、投注站兌換記錄、現金額度報表", [
    ["global.accountInfo", "Account Info", "Account", "出款彈窗、充值記錄的匯出檔也用這筆"],
    ["beforeAmount", "Amount before transaction", "Balance Before"],
    ["theTransactionAmount", "Transaction amount", "Transaction Amount"],
    ["orderNumber", "Order Number", "Order No.", "現金額度報表與提現記錄"],
    ["global.orderNo", "Order No", "Order No.", "資金明細與投注站兌換記錄，只差一個句點。運營寫在篩選那一段，第 10 章還沒有列。充值記錄與投注記錄的手機版也用這筆"],
    ["includeSubAgentData", "Contains sub Affiliate data", "Contains Sub-Agent Data", "投注站兌換記錄的篩選。運營寫在篩選那一段，第 10 章還沒有列。代理報表的篩選也用這筆"],
  ]),
  toFileItem("16.9", "充值、提現與實名驗證", [
    ["global.rechAddTime", "Recharge Time", "Deposit Time"],
    ["global.rechUserCount", "Total number of top-ups", "Deposit Count", "等回覆[[15.2#11|第 11 題]]"],
    ["global.rechFavourableSum", "Top up Bonus", "Deposit Bonus"],
    ["global.rechMoneySum", "Total recharge", "Total Deposit Amount"],
    ["realName", "Real Name", "Full Name", "出款彈窗也用這筆"],
    ["kycStatus", "Verification Identity Status", "KYC Status"],
    ["selectKycType", "Select verification method", "Verification Method"],
    ["smsVerify", "Mobile phone verification", "Mobile OTP", "驗證方式的其中一個選項。運營寫在版面那一段，第 11 章還沒有列"],
    ["phoneValidCode", "Mobile Verification Code", "Mobile OTP"],
    ["codeCheck", "Verification code check", "Verify Code"],
    ["kycInfo", "Real name authentication information", "ID Verification Details"],
    ["global.wdState", "Withdraw State", "Withdrawal Status"],
    ["userInfo", "User Info", "Player ID", "等回覆[[15.2#10|第 10 題]]"],
    ["global.actualPaymentAmount", "Actual Withdrawal Amount", "Requested Amount", "提現確認彈窗、出款彈窗也用這筆。等回覆[[15.2#1|第 1 題]]"],
    ["RiskcontrolRemarkss", "Risk control Remarks", "Risk Control Remarks"],
    ["global.totalMoney", "Total Withdrawn", "Total Withdrawal Amount"],
    ["userBalance", "User balance", "Available Balance"],
    ["global.deductionMoney", "Turnover check", "Turnover Requirement", "提現確認彈窗、查看流水的彈窗也用這筆"],
  ]),
  toFileItem("16.10", "子帳號管理", [
    ["accountRole", "Role account", "Role"],
    ["common.menuTitle.rolename", "Role name", "Role"],
  ]),
  toFileItem("16.11", "佣金報表", [
    ["global.validSettlementAmount", "Final settlement", "Final Settlement"],
    ["global.useProgramForProxies", "Main agent who is using this program", "Agents Using This Plan"],
    ["global.operation", "Action", "Manage", "兩張方案與近期注單的操作欄"],
  ]),
  toFileItem("16.12", "投注記錄", [
    ["sportStatus.allSettlementStatus", "All Settlement Status", "All Status"],
    ["global.homeTeamName", "HomeTeam Name", "Home Team"],
    ["global.awayTeamName", "AwayTeam Name", "Away Team"],
    ["sport.userAccount", "Member", "Username"],
    ["sport.orderTime", "Order Time", "Bet Time"],
    ["sport.content", "Detail", "Bet Detail"],
    ["constants.winAll1", "Profit", "Win", "近期注單電腦版的 Profit/Loss 是兩筆拼的，改這一筆就變成 Win/Loss。匯出檔的欄名會變成 Win。另一筆 Loss 英文不用改，譯文要補：Filipino 是 Talo，Cebuano 是 Pildi，Taglish 照英文"],
    ["netAmount", "Profit/Loss", "Win/Loss", "三方投注記錄，與近期注單的手機版"],
    ["sport.rebateAmount", "Rebate Amount", "Player Rebate Amount", "會員報表的手機版明細也用這筆"],
    ["firmCodeOption", "Game selection", "Game"],
    ["updateTime", "Update time", "Settled Time", "等回覆[[15.2#8|第 8 題]]"],
  ], { lead: "投注站投注記錄用的是同一批字，會全部一起變。" }),
  toFileItem("16.13", "看起來只改檔、先不要改的", [
    ["accountNameEmail", "Account/Name/Email", "Enter username, name, email or phone", "代理列表的搜尋欄。要等兩個搜尋欄合成一個，而且搜得到電話"],
    ["offline", "Offline", "Deactivated", "會員列表也用這筆，值要不要換還沒回覆[[15.3#6|第 6 題]]。另一半的 Online 要先拆成兩筆，兩個要一起改"],
    ["loginPwd", "Login password", "Account Password", "會員的充值彈窗。新增代理的表單也用這筆，運營在那裡保留 Login Password，要先拆成兩筆"],
  ]),
]

/** 要改試算表的字：只有代理後台用 → 玩家網站也用 → 要新增一筆 → 先不要改 → Cebuano 翻錯的 */
// prettier-ignore
const SHEET_ITEMS: SpecItem[] = [
  toFileItem("17.1", "只有代理後台在用，直接改", [
    ["B857", "Betting Station Redemption Records", "Station Transfer History", "選單與頁名"],
    ["B884", "Since Last Login", "Last Active", "代理列表、代理的會員頁、會員列表"],
    ["B881", "Registration Time", "Date Registered", "會員列表的欄名與時間篩選"],
    ["B730", "Add Code", "Add QR Code", "新增邀請碼的彈窗標題。等回覆[[15.2#15|第 15 題]]"],
    ["B854", "Transfer Out Platform", "Source Station", "投注站兌換記錄的欄名與篩選。運營在篩選寫的是 Source"],
    ["B855", "Transfer In Platform", "Destination Station", "投注站兌換記錄的欄名與篩選。運營在篩選寫的是 Destination"],
    ["B858", "Total Transaction Amount", "Total Amount", "投注站兌換記錄的總計。運營寫在篩選那一段，第 10 章還沒有列"],
    ["B859", "Total Results", "View Total", "投注站兌換記錄看總計的按鈕。運營寫在篩選那一段，第 10 章還沒有列"],
    ["B786", "Admin top-up", "Manual Credit", "代理報表的手機版明細"],
    ["B735", "Win/Lose (no rebate)", "Member Win/Loss", "代理報表的手機版明細。會員報表的手機版也用這筆，運營沒有寫到會員報表。等回覆[[15.2#16|第 16 題]]"],
    ["B804", "Actual result (incl. rebate)", "Actual Win/Loss", "代理報表的手機版明細。等回覆[[15.2#16|第 16 題]]"],
    ["B734", "Actual Win/Loss", "Win/Loss Amount", "會員報表的第三方遊戲報表。代理報表的手機卡片也用這筆"],
    ["B746", "Created Time", "Date Created", "佣金報表的兩張方案"],
  ], { isSheet: true }),
  toFileItem("17.2", "玩家網站也在用，改之前先決定", [
    ["P707", "Stake", "Stake Amount", "代理報表、會員報表的體育報表。等回覆[[15.3#1|第 1 題]]"],
    ["B231", "Stake", "Bet Amount", "三方投注記錄"],
    ["B234", "Stake", "Bet Amount", "三方投注記錄的手機卡片，兩張報表第三方遊戲報表的手機版明細"],
    ["tableWinLost", "Winning and Losing Amount", "Win/Loss Amount", "代理報表的第三方遊戲報表、會員報表的手機版明細、投注記錄的總計"],
    ["A117", "Type", "Bet Type", "投注記錄兩個頁籤的篩選"],
    ["Q091", "Please select a game", "All Games", "三方投注記錄的篩選"],
    ["P887", "League Name", "League", "近期注單的篩選"],
    ["P463", "Total Valid Bet", "Valid Bet Amount", "佣金報表的流水報表"],
  ], { isSheet: true, lead: "直接改這一筆，玩家網站下次同步時，同一個字也會一起變。\n不想動到玩家網站，就在試算表新增一筆給代理後台用，程式跟著換成新的那一筆。" }),
  toFileItem("17.3", "要新增一筆，程式也要跟著換", [
    ["B736", "Bet Count", "Bets Placed", "· 用新的一筆：代理報表的手機版明細\n· 留在原本：會員報表的手機版明細"],
    ["B736", "Bet Count", "Bets Placed/Count", "會員報表的手機版明細，直接改原本這一筆"],
    ["B84", "Bet Amount", "Stake Amount", "· 用新的一筆：代理報表、會員報表的體育報表，手機版明細的已結算區\n· 留在原本：兩張報表的第三方遊戲報表"],
    ["B799", "Please select type", "All Types", "· 用新的一筆：三方投注記錄的類型篩選\n· 留在原本：佣金提現的新增銀行卡"],
    ["B76", "All", "All Types", "· 用新的一筆：近期注單的類型篩選\n· 留在原本：玩家網站的「全部」"],
    ["A013", "Hint", "Confirmation", "· 用新的一筆：會員充值的確認彈窗\n· 留在原本：實名驗證、密碼管理的彈窗，玩家網站"],
    ["B378", "Time", "Settlement Time", "· 用新的一筆：佣金報表兩張報表的欄名\n· 留在原本：各頁的時間篩選，玩家網站"],
    ["B382", "Note", "Remarks", "· 用新的一筆：代理列表、投注站兌換記錄、投注記錄、個人中心、出款彈窗\n· 留在原本：佣金提現，玩家網站"],
    ["P299", "Order Number", "Order No.", "· 用新的一筆：投注記錄、投注站兌換記錄的篩選\n· 留在原本：佣金提現，玩家網站"],
  ], { isSheet: true, lead: "這些字現在好幾個地方共用同一筆，有的地方要改、有的地方不改。在試算表新增一筆放新的字，要改的地方換成用新的那一筆。「編號」是現在那一筆的。" }),
  toFileItem("17.4", "先不要改的", [
    ["B757", "Please enter account/name", "Enter username, name, email or phone", "會員列表的搜尋欄。要等搜尋欄合成一個，而且搜得到電話"],
    ["B768", "Neg. profit report", "GGR Commission Report", "運營標可選，等回覆[[15.3#5|第 5 題]]"],
    ["B769", "Turnover report", "Turnover Commission Report", "運營標可選，等回覆[[15.3#5|第 5 題]]"],
    ["B770", "Neg. profit plan", "GGR Commission Plan", "運營標可選，等回覆[[15.3#5|第 5 題]]"],
    ["B771", "Turnover plan", "Turnover Commission Plan", "運營標可選，等回覆[[15.3#5|第 5 題]]"],
    ["B789", "Please select settlement status", "All Status", "三方投注記錄的狀態篩選。畫面上看到的是選項 All，不是這一筆，只改這裡看不出變化，要動程式"],
  ], { isSheet: true }),
  {
    no: "17.5",
    title: "Cebuano 本來就翻錯的",
    blocks: [
      {
        type: "text",
        text: "這幾筆英文不用改，是試算表的 Cebuano 那一欄翻錯了意思，開放 Cebuano 之前要先改好。\n標「玩家網站也在用」的，改了之後玩家網站下次同步也會一起變對。\n這裡只看過代理後台用到的字，沒有逐筆校對，可能還有別的。",
      },
      {
        type: "table",
        head: ["英文", "現在的 Cebuano", "實際意思", "改成", "編號", "備註"],
        rows: [
          { cells: ["Success", "Napakyas", "失敗", "Malampuson", "B346", "投注站兌換記錄的狀態。失敗也叫 Napakyas，成功與失敗分不出來。玩家網站也在用"] },
          { cells: ["Withdrawal Amount", "Libre nga Paikot", "免費旋轉", "Kantidad sa Pag-withdraw", "Q083", "代理報表的資金報表、佣金提現的表單"] },
          { cells: ["Transfer Amount", "Sulod sa dula", "遊戲裡面", "Kantidad sa Pagbalhin", "B623", "佣金轉帳的金額欄。玩家網站也在用"] },
          { cells: ["Amount", "Gibanabana", "大約、估計", "Kantidad", "B379", "資金明細、佣金明細的金額篩選。玩家網站也在用"] },
          { cells: ["Please enter address", "Palihug pilia ang lungsod", "請選擇城市", "Palihug isulod ang address", "B688", "實名驗證的地址欄。玩家網站也在用"] },
          { cells: ["Rebate", "Rebate sa Ahente", "代理返水", "Rebate", "TR0060", "資金明細的交易類型"] },
          { cells: ["Slot", "Puwang", "空隙", "Slot", "B04", "佣金報表的遊戲類型。Filipino 也翻錯，一樣改成 Slot"] },
          { cells: ["Send Gift Money", "Magpadala og Pula", "送出紅色", "Pagpadala og Regalo", "TR0023", "資金明細的交易類型。Filipino 也翻錯，改成 Pagpapadala ng Regalo"] },
          { cells: ["Receive Gift", "Dawat Pula", "收到紅色", "Pagdawat og Regalo", "TR0038", "資金明細的交易類型。Filipino 也翻錯，改成 Pagtanggap ng Regalo"] },
          { cells: ["Please select settlement status", "Palihug isulod ang match ID", "請輸入比賽 ID", "Palihug pilia ang kahimtang sa settlement", "B789", "三方投注記錄的狀態篩選。畫面上顯示的是選項 All，現在還看不到這一筆"] },
        ],
      },
    ],
  },
]

/** 改字清單：只改前端檔案的一章、要改試算表的一章 */
export const PORTAL_WORDING_FILES: SpecSection[] = [
  {
    no: "16",
    title: "只改前端檔案",
    change: "en/old.json",
    group: "改字清單",
    summary:
      "英文在 src/i18n/en/old.json，把舊的字換成新的就好，不用動程式，改完重新打包部署才看得到。三種新語言現在都還沒有這份檔，要各新增一份。\n三種譯文是我們先翻的初稿，還沒有請母語的人看過，誰來定稿還沒決定[[15.1#1|第 1 題]]。\n一筆字好幾頁共用時只列一次，寫在第一個用到的那一頁。要先拆成兩筆[[2.4]]或要動版面的字，不在這一章。",
    copyNote: "從第 2 到 14 章整理的改字清單，規則以各章為準",
    items: LOCAL_ITEMS,
  },
  {
    no: "17",
    title: "要改試算表",
    change: "en/common.json",
    group: "改字清單",
    summary:
      "這些字從試算表同步到 src/i18n/en/common.json，直接改檔會被下一次同步蓋掉。要改試算表，同步之後再重新打包部署。「編號」是試算表的第一欄，用它找到那一列。\n試算表的 Filipino 與 Cebuano 兩欄現在放的是舊英文的譯文，要一起換，空著的補上；Taglish 還沒有欄位，要新增一欄。前端現在只有 Filipino 的檔，Cebuano 與 Taglish 要各新增一份。\n三種譯文是我們先翻的初稿，還沒有請母語的人看過，誰來定稿還沒決定[[15.1#1|第 1 題]]。",
    copyNote: "從第 2 到 14 章整理的改字清單，規則以各章為準",
    items: SHEET_ITEMS,
  },
]
