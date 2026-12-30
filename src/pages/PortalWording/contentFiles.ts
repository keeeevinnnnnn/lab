import { PORTAL_LOCAL_WORDS, type PortalLocalWord } from "./wordsLocal"
import type { SpecItem, SpecSection } from "@/components/SpecPage/types"

/** 一筆要改的字：檔案或試算表裡的名稱、現在、改版後、備註 */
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
  /** 整節都先不要改 */
  isHold?: boolean
}

/**
 * 清單的一節：現在、改版後、三種譯文、試算表編號、備註。
 * 編號只有試算表的才放，整節都沒有備註就不放備註欄
 */
const toFileItem = (
  no: string,
  title: string,
  words: PortalFileWord[],
  { lead, isSheet = false, isHold = false }: FileItemOptions = {},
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
          "現在 English",
          isHold ? "之後改成 English" : "改版後 English",
          "Filipino",
          "Cebuano",
          "Taglish",
          ...(isSheet ? ["試算表編號"] : []),
          ...(hasNote ? ["備註"] : []),
        ],
        versions: { now: 0, after: 1, locals: 3, isHold },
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
  ], { lead: "七個選單裡，另外三個不在這裡：Station Transfer History 要改試算表[[17.1]]；Deposit Record 與 KYC 要先拆成兩筆[[18.1]]。" }),
  toFileItem("16.2", "直屬代理管理", [
    ["lowerVipNum", "Number of Players", "No. of Players"],
    ["lowerDlNum", "Number of Downline Agents", "Sub-Agents"],
    ["global.nation", "nation", "Country", "新增代理的表單也用這筆"],
    ["addTime", "Add Time", "Date Created", "代理的會員頁、子帳號管理的兩個頁籤也用這筆"],
    ["unlogin", "Not logged", "–", "從來沒登入過的人。代理的會員頁、會員列表也用這筆，運營只寫了代理列表"],
    ["operate", "Action", "Manage", "每一頁的操作欄都用這筆。實名驗證頁的這個字之後要拿掉，按鈕留著[[11.6#Action]]"],
    ["recharge", "Recharge", "Deposit", "手機明細的按鈕、充值彈窗的標題、充值頁的頁籤"],
    ["rechargeAmount", "Recharge Amount", "Deposit Amount", "會員的充值彈窗、充值表單、代理報表也用這筆"],
    ["global.changeStateTitle", "Change Status", "Change Account Status"],
    ["frozen", "Frozen", "Freeze", "代理列表、會員列表的狀態也用這筆。選項底下多的那行說明要另外動程式[[4.4]]"],
    ["deactivated", "Disabled", "Deactivated", "代理列表、會員列表、新增子帳號的狀態也用這筆。選項底下多的那行說明要另外動程式[[4.4]]。等回覆[[15.2#4|第 4 題]]"],
  ]),
  toFileItem("16.3", "直屬會員管理", [
    ["currentAmount", "Current Balance", "Balance", "代理的會員頁、個人中心也用這筆。等回覆[[15.2#12|第 12 題]]"],
    ["inviteCode", "Invitation Code", "Invite Code", "邀請碼管理也用這筆"],
    ["rechCount", "Count of Deposit/Withdrawal", "Deposits / Withdrawals", "等回覆[[15.3#2|第 2 題]]"],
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
    ["tdc", "Recharge discount/fee", "Deposit Bonus/Commission", "檔案裡有兩筆一樣的英文，這筆是代理報表用的。等回覆[[15.3#3|第 3 題]]"],
    ["rechargeOfferFee", "Recharge discount/handling fee", "Deposit Bonus/Commission", "手機版明細。等回覆[[15.3#3|第 3 題]]"],
  ]),
  toFileItem("16.7", "會員報表", [
    ["betHeader", "Bet(Calculate By Bet Time)", "Betting Activity (by Bet Time)"],
    ["bettingArea", "Betting Area (by time of bet)", "Betting Activity (by Bet Time)", "手機版明細。代理報表的同一個標題也用這筆，運營沒有寫到代理報表"],
    ["favourable", "Recharge discount/fee", "Deposit Adjustment", "檔案裡有兩筆一樣的英文，這筆是會員報表用的。等回覆[[15.3#3|第 3 題]]"],
    ["sport.validBetNum", "Number of Valid Bets", "Valid Bets", "代理報表的手機版總計也用這筆"],
  ]),
  toFileItem("16.8", "資金明細、投注站兌換記錄、現金額度報表", [
    ["global.accountInfo", "Account Info", "Account", "出款彈窗、充值記錄的匯出檔也用這筆"],
    ["beforeAmount", "Amount before transaction", "Balance Before"],
    ["theTransactionAmount", "Transaction amount", "Transaction Amount"],
    ["orderNumber", "Order Number", "Order No.", "現金額度報表與提現記錄"],
    ["global.orderNo", "Order No", "Order No.", "資金明細與投注站兌換記錄，只差一個句點。充值記錄與投注記錄的手機版也用這筆"],
    ["includeSubAgentData", "Contains sub Affiliate data", "Contains Sub-Agent Data", "投注站兌換記錄的篩選。代理報表的篩選也用這筆"],
  ]),
  toFileItem("16.9", "充值、提現與實名驗證", [
    ["global.rechAddTime", "Recharge Time", "Deposit Time"],
    ["global.rechUserCount", "Total number of top-ups", "Deposit Count", "等回覆[[15.2#11|第 11 題]]"],
    ["global.rechFavourableSum", "Top up Bonus", "Deposit Bonus"],
    ["global.rechMoneySum", "Total recharge", "Total Deposit Amount"],
    ["realName", "Real Name", "Full Name", "出款彈窗也用這筆"],
    ["kycStatus", "Verification Identity Status", "KYC Status"],
    ["selectKycType", "Select verification method", "Verification Method"],
    ["smsVerify", "Mobile phone verification", "Mobile OTP", "驗證方式的其中一個選項"],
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
  ], { isHold: true }),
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
    ["B858", "Total Transaction Amount", "Total Amount", "投注站兌換記錄的總計"],
    ["B859", "Total Results", "View Total", "投注站兌換記錄看總計的按鈕"],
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
  ], { isSheet: true, lead: "這一節要走哪一種還沒決定，等回覆[[15.4#12|第 12 題]]。\n· 直接改這一筆：玩家網站下次同步時，同一個字也會一起變\n· 新增一筆只給代理後台用：玩家網站不變，程式要跟著換成新的那一筆" }),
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
  ], { isSheet: true, lead: "這些字現在好幾個地方共用同一筆，有的地方要改、有的地方不改。在試算表新增一筆放新的字，要改的地方換成用新的那一筆。「試算表編號」是現在那一筆的。" }),
  toFileItem("17.4", "先不要改的", [
    ["B757", "Please enter account/name", "Enter username, name, email or phone", "會員列表的搜尋欄。要等搜尋欄合成一個，而且搜得到電話"],
    ["B768", "Neg. profit report", "GGR Commission Report", "運營標可選，等回覆[[15.3#5|第 5 題]]"],
    ["B769", "Turnover report", "Turnover Commission Report", "運營標可選，等回覆[[15.3#5|第 5 題]]"],
    ["B770", "Neg. profit plan", "GGR Commission Plan", "運營標可選，等回覆[[15.3#5|第 5 題]]"],
    ["B771", "Turnover plan", "Turnover Commission Plan", "運營標可選，等回覆[[15.3#5|第 5 題]]"],
    ["B789", "Please select settlement status", "All Status", "三方投注記錄的狀態篩選。畫面上看到的是選項 All，不是這一筆，只改這裡看不出變化，要動程式"],
  ], { isSheet: true, isHold: true }),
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
        head: [
          "英文",
          "現在 Cebuano",
          "實際意思",
          "改版後 Cebuano",
          "試算表編號",
          "備註",
        ],
        versions: { now: 1, after: 3 },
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

/** 只改檔不夠、要先動程式的字：拆成兩筆 → 動版面或整句重寫 → 語系檔裡沒有 */
// prettier-ignore
const CODE_ITEMS: SpecItem[] = [
  toFileItem("18.1", "要先拆成兩筆", [
    ["rechargeRecord", "Recharge Record", "Deposit Record", "選單與頁名，改原本這一筆"],
    ["rechargeRecord", "Recharge Record", "Deposit Records", "充值頁的頁籤，用新的一筆"],
    ["withdrawRecord", "Withdrawal record", "Withdrawal Records", "· 用新的一筆：提現頁的頁籤\n· 留在原本：選單與頁名、佣金提現"],
    ["kyc", "Verification Identity", "KYC", "· 用新的一筆：選單與頁名\n· 留在原本：實名驗證表單的標題"],
    ["googlevalidCode", "Google CAPTCHA", "Enter 6-digit code", "登入頁的提示文字，改原本這一筆"],
    ["googlevalidCode", "Google CAPTCHA", "2FA QR Code", "子帳號管理的欄名，用新的一筆"],
    ["global.agentAccount", "Agent Account", "Agent", "· 用新的一筆：代理的充值彈窗\n· 留在原本：佣金報表、佣金提現、代理報表、會員報表，代理的改密碼與改狀態彈窗"],
    ["global.agentAccount", "Agent Account", "Account", "會員的充值彈窗，再新增一筆"],
    ["online", "Online", "Active Status", "代理的會員頁與會員列表的欄名，改原本這一筆"],
    ["online", "Online", "Activated", "代理的會員頁這一欄的值，用新的一筆，跟 Offline 一起改[[16.13#Offline]]。會員列表的值要不要換，等回覆[[15.3#6|第 6 題]]。這個字合不合適，等回覆[[15.2#4|第 4 題]]"],
    ["amountAfter", "Amount after transaction", "Balance", "· 用新的一筆：資金明細\n· 留在原本：佣金提現"],
    ["amountAfter", "Amount after transaction", "Balance After", "現金額度報表，再新增一筆"],
    ["betNum", "Number of Bets", "Bets Placed/Count", "會員報表的體育報表，改原本這一筆"],
    ["betNum", "Number of Bets", "Bets Placed", "會員報表的第三方遊戲報表，用新的一筆"],
    ["noteOdd", "Number of Bets", "Settled Bets/Count", "會員報表已結算的那一欄，改原本這一筆"],
    ["noteOdd", "Number of Bets", "Single Bets", "代理報表的手機版明細，用新的一筆。等回覆[[15.2#7|第 7 題]]"],
    ["activityMoney", "Event amount", "Promotion Amount", "代理報表，用新的一筆。會員報表是跟紅包金額合成一個字[[9.1#Event amount/packet amount]]"],
    ["packetMoney", "packet amount", "Bonus Packet Amount", "代理報表，用新的一筆。會員報表是跟活動金額合成一個字[[9.1#Event amount/packet amount]]"],
    ["betsTime", "Time", "Transfer Time", "投注站兌換記錄，改原本這一筆"],
    ["betsTime", "Time", "Withdrawal Time", "提現記錄，用新的一筆"],
    ["withdrawAmount", "Withdraw amount", "Amount Withdrawn", "提現記錄，改原本這一筆。等回覆[[15.2#2|第 2 題]]"],
    ["withdrawAmount", "Withdraw amount", "Withdrawal Amount", "提現表單與提現確認彈窗，用新的一筆。等回覆[[15.2#3|第 3 題]]"],
    ["global.withdrawType", "Payment method", "Payment Method", "· 用新的一筆：提現記錄\n· 留在原本：佣金提現"],
    ["verify", "Real-name authentication", "Start KYC Verification", "· 用新的一筆：實名驗證頁的按鈕\n· 留在原本：充值頁查看 KYC 的彈窗標題"],
  ], { lead: "這些字現在好幾個地方共用同一筆，要變成不同的新字。在前端檔案新增一筆，程式換成用新的那一筆。\n順序是先新增、程式換好，最後才改原本那一筆。反過來做，還沒換的地方會先變成錯的字。" }),
  toFileItem("18.2", "要動版面或整句重寫", [
    ["", "Transaction Amount/Fee", "Deposit Amount", "充值記錄，一欄拆成兩欄的第一欄[[11.1#Transaction Amount/Fee]]"],
    ["", "Transaction Amount/Fee", "Fee Amount", "充值記錄，一欄拆成兩欄的第二欄[[11.1#Transaction Amount/Fee]]"],
    ["", "Recharge amount/Withdrawal amount", "Deposit Amount", "會員報表，一欄拆成兩欄的第一欄[[9.1#Recharge amount/Withdrawal amount]]"],
    ["", "Recharge amount/Withdrawal amount", "Withdrawal Amount", "會員報表，一欄拆成兩欄的第二欄[[9.1#Recharge amount/Withdrawal amount]]"],
    ["", "Event amount/packet amount", "Bonus Amount", "會員報表，兩個字合成一個[[9.1#Event amount/packet amount]]。等回覆[[15.3#4|第 4 題]]"],
    ["", "SPORT/ThirdBalance/LockingQuota", "Balance Summary", "投注站報表，三個字合成一個[[7.1#SPORT/ThirdBalance/LockingQuota]]"],
    ["", "Stake/Bet Amount", "Bet Amount", "投注記錄，兩個字合成一個[[14.2#Stake/Bet Amount]]。等回覆[[15.2#9|第 9 題]]"],
    ["", "Credit Balance: 0", "Current Balance: PHP 0.00", "會員的充值彈窗，多了幣別與兩位小數[[5.2#Credit Balance: 0]]。等回覆[[15.2#12|第 12 題]]"],
    ["", "（現在沒有）", "Authenticator Code", "登入頁多一行標籤[[3.1]]"],
    ["", "（現在沒有）", "Player Information", "充值表單多一行標題[[11.2]]"],
    ["", "（現在沒有）", "Withdrawal Details", "提現表單多一行標題[[11.5]]"],
    ["", "（現在沒有）", "Account is active and fully operational.", "改代理狀態的彈窗，Normal 底下多一行說明[[4.4]]"],
    ["", "（現在沒有）", "Temporarily suspend account activity.", "改代理狀態的彈窗，Freeze 底下多一行說明[[4.4]]"],
    ["", "（現在沒有）", "Permanently disable account access.", "改代理狀態的彈窗，Deactivated 底下多一行說明[[4.4]]"],
    ["confirmRechargeForAgent", "Confirm if you are deposite to Affiliate agent001?", "You are about to deposit ₱1,000.00 to affiliate agent001. Please confirm to proceed.", "代理充值的確認句。金額與帳號是代進去的，譯文裡的位置要一起留。等回覆[[15.4#8|第 8 題]]"],
    ["confirmRechargeForVip", "Confirm if you are deposite to membership 【player001】？", "You are about to deposit ₱1,000.00 to affiliate player001. Please confirm to proceed.", "會員充值的確認句。金額與帳號是代進去的，譯文裡的位置要一起留。等回覆[[15.2#14|第 14 題]]"],
  ], { lead: "這些是一欄拆成兩欄、幾個字合成一個、多出一行字，或整句重寫的，光換語系檔沒有用。長相以備註指到的那一節為準。" }),
  toFileItem("18.3", "語系檔裡還沒有", [
    ["", "Jackpot", "Jackpot Amount", "近期注單。現在直接寫死在程式裡，要改成從語系檔拿"],
    ["", "Jackpot Bonus", "Jackpot Bonus Amount", "近期注單。現在直接寫死在程式裡，要改成從語系檔拿"],
    ["", "Location", "Home", "麵包屑的第一層，佣金提現不改[[2.3]]。現在的 Location 在試算表 P864；試算表的 B10 也是 Home，但 Filipino 是 Bahay、Cebuano 是 Balay，意思是房子，不能直接拿來用"],
    ["", "（現在沒有）", "Team Accounts", "子帳號管理的麵包屑最後一層。頁籤要不要用同一個字，等回覆[[15.3#9|第 9 題]]"],
    ["", "（現在沒有）", "Role Permissions", "子帳號管理的麵包屑最後一層。頁籤要不要用同一個字，等回覆[[15.3#9|第 9 題]]"],
    ["", "（現在沒有）", "You are about to withdraw ₱1,000.00 …", "會員提款的確認句，程式裡沒有這個彈窗。做不做等回覆[[15.4#5|第 5 題]]，要做再請運營補完整句"],
  ], { lead: "這些字現在直接寫在程式裡，或整個介面都還沒有，要新增一筆再接上去。\n麵包屑的其他幾層用的是選單與頁名的字，不用另外新增。" }),
]

/** 改字清單：只改前端檔案 → 要改試算表 → 要先動程式 */
export const PORTAL_WORDING_FILES: SpecSection[] = [
  {
    no: "16",
    title: "只改前端檔案",
    change: "前端自己改",
    group: "改字清單",
    summary:
      "英文在 src/i18n/en/old.json，把舊的字換成新的就好，不用動程式，改完重新打包部署才看得到。三種新語言現在都還沒有這份檔，要各新增一份。\n**逐筆改，不要整份取代**：同一個英文在檔案裡可能有好幾筆，只有一部分要改；也有改完的新字剛好是另一筆的舊字，例如 Total recharge 改成 Total Deposit Amount，而原本的 Total Deposit Amount 要改成 Deposit Amount，整份取代會連改兩次。\n三種譯文是我們先翻的初稿，還沒有請母語的人看過，誰來定稿還沒決定[[15.1#1|第 1 題]]。\n一筆字好幾頁共用時只列一次，寫在第一個用到的那一頁。要先拆成兩筆或要動版面的字，另外列一章[[18.1]]。",
    copyNote: "從第 2 到 14 章整理的改字清單，規則以各章為準",
    items: LOCAL_ITEMS,
  },
  {
    no: "17",
    title: "要改試算表",
    change: "改試算表，再同步",
    group: "改字清單",
    summary:
      "這些字從試算表同步到 src/i18n/en/common.json，直接改檔會被下一次同步蓋掉。要改試算表，同步之後再重新打包部署。「試算表編號」是試算表的第一欄，用它找到那一列。\n試算表的 Filipino 與 Cebuano 兩欄現在放的是舊英文的譯文，要一起換，空著的補上；Taglish 還沒有欄位，要新增一欄。前端現在只有 Filipino 的檔，Cebuano 與 Taglish 要各新增一份。\n三種譯文是我們先翻的初稿，還沒有請母語的人看過，誰來定稿還沒決定[[15.1#1|第 1 題]]。",
    copyNote: "從第 2 到 14 章整理的改字清單，規則以各章為準",
    items: SHEET_ITEMS,
  },
  {
    no: "18",
    title: "要先動程式的字",
    change: "工程先改，字才換得上去",
    group: "改字清單",
    summary:
      "這些字只改檔案不會對，要等程式一起改。先把新字與三種譯文列好，排到程式時直接拿來用。\n三種譯文是我們先翻的初稿，還沒有請母語的人看過，誰來定稿還沒決定[[15.1#1|第 1 題]]。\n有兩件事不用準備字，沒有列進來：實名驗證頁拿掉 Action 這個字[[11.6#Action]]；會員充值彈窗的 Upline 還不知道是指哪裡，等回覆[[15.4#6|第 6 題]]。",
    copyNote: "從第 2 到 14 章整理的改字清單，規則以各章為準",
    items: CODE_ITEMS,
  },
]
