import { PORTAL_GONE } from "./constants"
import { PORTAL_SPLIT_BLOCKS, PORTAL_SPLIT_NO } from "./splitWords"
import { PORTAL_LOCAL_WORDS, type PortalLocalWord } from "./wordsLocal"
import type { SpecItem, SpecSection } from "@/components/SpecPage/types"

/** 一筆要改的字：檔案或試算表裡的名稱、現在、改版後，再接這一節自己多的幾欄 */
type PortalFileWord = [
  key: string,
  now: string,
  after: PortalLocalWord | typeof PORTAL_GONE,
  ...more: string[],
]

type FileItemOptions = {
  /** 表格上方的一段話 */
  lead?: string
  /** 名稱是試算表原有分頁的編號，要顯示；其他的名稱只留在這份原始檔 */
  isSheet?: boolean
  /** 同一個舊字分成好幾種新字時，舊字併成一格 */
  isGrouped?: boolean
  /** 最右邊多的幾欄叫什麼 */
  heads?: string[]
}

/** 最右邊兩欄：不只換字的，要怎麼做、換哪裡 */
const HOW_HEADS = ["怎麼做", "換哪裡"]

/** 怎麼做的三種小籤：新增一筆、改原本那一筆、換成別處已經有的 */
const ADD = "{{add|新增一筆}}"
const EDIT = "{{edit|改原本那筆}}"
const REUSE = "{{reuse|用已有的}}"
/** 不是換字，整個拿掉 */
const GONE = "{{edit|拿掉}}"
/** 整個拿掉的，三種譯文都不用填 */
const GONE_LOCALS = ["–", "–", "–"]

/** 是不是直接改原本那一筆，how 是「怎麼做」那一格 */
export const isPortalEdit = (no: string, how = "") =>
  no === "16.1" || no.startsWith("15") || how.startsWith(EDIT)

/** 是不是換成新增的或別處已經有的那一筆 */
export const isPortalMove = (how = "") =>
  how.startsWith(ADD) || how.startsWith(REUSE)

/** 清單的一節：現在、改版後、三種譯文、試算表編號（試算表的才放），再接這一節自己多的幾欄 */
const toFileItem = (
  no: string,
  title: string,
  words: PortalFileWord[],
  options: FileItemOptions = {},
): SpecItem => {
  const { lead, isSheet, isGrouped, heads = [] } = options

  return {
    no,
    title,
    blocks: [
      ...(lead ? [{ type: "text" as const, text: lead }] : []),
      {
        type: "table",
        head: [
          "現在 English",
          "改版後 English",
          "Filipino",
          "Cebuano",
          "Taglish",
          ...(isSheet ? ["試算表編號"] : []),
          ...heads,
        ],
        versions: { now: 0, after: 1, locals: 3, isGrouped },
        rows: words.map(([key, now, after, ...more]) => ({
          id: key,
          cells: [
            now,
            after,
            ...(after === PORTAL_GONE
              ? GONE_LOCALS
              : PORTAL_LOCAL_WORDS[after]),
            ...(isSheet ? [key] : []),
            ...heads.map((_, i) => more[i] ?? ""),
          ],
        })),
      },
    ],
  }
}

/** 現在只在前端檔案、要放進新分頁的字，一頁一節 */
// prettier-ignore
const LOCAL_ITEMS: SpecItem[] = [
  toFileItem("15.1", "選單與頁名", [
    ["userInviteTitle", "Invitation Code Generator", "Invitation Codes"],
    ["delegateReport", "Agent Report", "Agent Performance Report"],
    ["funddetail", "Funds Details", "Transaction History"],
    ["cashQuotaReport", "Cash Balance Report", "Balance Ledger"],
    ["common.menuTitle.dashboard", "Main", "Home"],
    ["agentList", "Agent management\n> 只把 management 改成大寫開頭", "Agent Management"],
    ["bigAgentList", "Main Agent management\n> 只把 management 改成大寫開頭", "Main Agent Management"],
  ], { lead: "八個選單裡，另外三個不在這裡：Station Transfer History 在試算表原有的分頁[[16.1#Betting Station Redemption Records|那一筆]]；Deposit Record 與 KYC 要先拆成兩筆[[17.1#Recharge Record → Deposit Record#Verification Identity|這兩筆]]。" }),
  toFileItem("15.2", "直屬代理管理", [
    ["lowerVipNum", "Number of Players", "No. of Players"],
    ["lowerDlNum", "Number of Downline Agents", "Sub-Agents"],
    ["global.nation", "nation", "Country"],
    ["addTime", "Add Time", "Date Created"],
    ["unlogin", "Not logged", "–"],
    ["operate", "Action", "Manage"],
    ["recharge", "Recharge", "Deposit"],
    ["rechargeAmount", "Recharge Amount", "Deposit Amount"],
    ["global.changeStateTitle", "Change Status", "Change Account Status"],
    ["frozen", "Frozen", "Freeze"],
    ["deactivated", "Disabled", "Deactivated"],
    ["global.state3", "Deactivate", "Deactivated"],
    ["offline", "Offline\n> 跟 Online 的值一起換[[17.1#Online → Activated|Online]]", "Deactivated"],
  ]),
  toFileItem("15.3", "直屬會員管理", [
    ["currentAmount", "Current Balance", "Balance"],
    ["inviteCode", "Invitation Code", "Invite Code"],
    ["rechCount", "Count of Deposit/Withdrawal", "Deposits / Withdrawals"],
    ["rechMoney", "Total Deposit Amount", "Deposit Amount"],
    ["uwMoney", "Total Withdrawal", "Withdrawals"],
    ["lastLoginIp", "Last Login IP", "Last IP"],
    ["loginLastIp", "Last login IP", "Last IP"],
    ["regIp", "Register IP", "IP Address"],
    ["isStatePass.verified", "verified", "Verified"],
    ["isStatePass.notCertified", "Not vertified", "Not Verified"],
    ["plsEnterRechargeAmount", "Please enter the deposit amount", "Enter amount"],
  ]),
  toFileItem("15.4", "邀請碼管理", [
    ["regNum", "Number Registered", "Users Registered"],
    ["copyInviteLink", "Copy invite link", "Copy Link"],
    ["qr", "Qr code", "QR Code"],
  ]),
  toFileItem("15.5", "投注站報表", [
    ["dailyReportTitle", "DailyReport", "Daily Report"],
    ["lastWeek", "Last weed", "Last Week"],
    ["thisWeek", "This week", "This Week"],
    ["thisMonth", "This month", "This Month"],
    ["lastMonth", "Last month", "Last Month"],
    ["agentCount", "Number of agents", "Agents"],
    ["enableBet", "Valid bet", "Valid Bet"],
    ["handSaveMoney", "Manual deposit", "Manual Deposit"],
    ["withdrawCash", "Withdrawal\n> 名稱是 withdrawCash", "Withdrawals"],
    ["maoLi", "Gross profit", "Gross Profit"],
    ["addMember", "Add Member", "New Members"],
    ["liveVip", "Active member", "Active Members"],
  ]),
  toFileItem("15.6", "代理報表", [
    ["fundsReport", "Funds Report", "Fund Reports"],
    ["numberOfBets", "Number of bets", "Bets Placed"],
    ["betOnTheSingular", "Number of Bets\n> 名稱是 betOnTheSingular", "Single Bets"],
    ["numberOfValidBets", "Number of valid bets", "Valid Bets"],
    ["validBetAmount", "Valid bet amount", "Valid Bet Amount"],
    ["mwol", "Member Win/Loss (excl. rebate)", "Member Win/Loss"],
    ["awl", "Actual Win/Loss (incl. rebate)", "Actual Win/Loss"],
    ["membershipNumber", "Membership Number", "Member ID"],
    ["numberOfPens", "Bet Count", "Transactions/Count"],
    ["tpjwa", "Third-party Jackpot Contribution", "Jackpot Withdrawal Amount"],
    ["jackpot", "Jackpot Rebate", "Jackpot Withdrawal Amount"],
    ["tpjp", "Third-party Jackpot Payouts", "Jackpot Payout Amount"],
    ["jackBonus", "Jackpot Payout", "Jackpot Payout Amount"],
    ["tpgr", "Third-party Game Rebates", "Game Rebates"],
    ["thirdGameRebate", "Third-party game rebate", "Game Rebates"],
    ["amitb", "Admin top-up", "Manual Credit"],
    ["domitb", "Admin deduction", "Manual Debit"],
    ["tdc", "Recharge discount/fee\n> 名稱是 tdc", "Deposit Bonus/Commission"],
    ["rechargeOfferFee", "Recharge discount/handling fee", "Deposit Bonus/Commission"],
  ]),
  toFileItem("15.7", "會員報表", [
    ["betHeader", "Bet(Calculate By Bet Time)", "Betting Activity (by Bet Time)"],
    ["bettingArea", "Betting Area (by time of bet)", "Betting Activity (by Bet Time)"],
    ["favourable", "Recharge discount/fee\n> 名稱是 favourable", "Deposit Adjustment"],
    ["sport.validBetNum", "Number of Valid Bets", "Valid Bets"],
  ]),
  toFileItem("15.8", "資金明細、投注站兌換記錄、現金額度報表", [
    ["global.accountInfo", "Account Info", "Account"],
    ["beforeAmount", "Amount before transaction", "Balance Before"],
    ["theTransactionAmount", "Transaction amount", "Transaction Amount"],
    ["orderNumber", "Order Number", "Order No."],
    ["global.orderNo", "Order No", "Order No."],
    ["includeSubAgentData", "Contains sub Affiliate data", "Contains Sub-Agent Data"],
  ]),
  toFileItem("15.9", "充值、提現與實名驗證", [
    ["global.rechAddTime", "Recharge Time", "Deposit Time"],
    ["global.rechUserCount", "Total number of top-ups", "Deposit Count"],
    ["global.rechFavourableSum", "Top up Bonus", "Deposit Bonus"],
    ["global.rechMoneySum", "Total recharge", "Total Deposit Amount"],
    ["realName", "Real Name", "Full Name"],
    ["kycStatus", "Verification Identity Status", "KYC Status"],
    ["selectKycType", "Select verification method", "Verification Method"],
    ["smsVerify", "Mobile phone verification", "Mobile OTP"],
    ["phoneValidCode", "Mobile Verification Code", "Mobile OTP"],
    ["codeCheck", "Verification code check", "Verify Code"],
    ["kycInfo", "Real name authentication information", "ID Verification Details"],
    ["global.wdState", "Withdraw State", "Withdrawal Status"],
    ["userInfo", "User Info", "Player ID"],
    ["RiskcontrolRemarkss", "Risk control Remarks", "Risk Control Remarks"],
    ["global.totalMoney", "Total Withdrawn", "Total Withdrawal Amount"],
    ["userBalance", "User balance", "Available Balance"],
    ["withdrawalAmount", "Withdrawal amount\n> 名稱是 withdrawalAmount，出款彈窗中間的小標題", "Withdrawal Amount"],
    ["global.actualPaymentAmount", "Actual Withdrawal Amount", "Amount Withdrawn"],
    ["global.deductionMoney", "Turnover check", "Turnover Requirement"],
    ["prompt", "Alert", "Confirmation"],
  ]),
  toFileItem("15.10", "子帳號管理", [
    ["accountRole", "Role account", "Role"],
    ["common.menuTitle.rolename", "Role name", "Role"],
    ["constants.stateDeactivate", "Block Up", "Deactivated"],
    ["RolePermissions", "Sub- Account Permission Management", "Role Permissions"],
    ["googleAuthDesc2", "Click here to void previous captcha", "Reset QR Code"],
  ]),
  toFileItem("15.11", "佣金報表", [
    ["global.validSettlementAmount", "Final settlement", "Final Settlement"],
    ["global.useProgramForProxies", "Main agent who is using this program", "Agents Using This Plan"],
    ["global.operation", "Action", "Manage"],
  ]),
  toFileItem("15.12", "投注記錄", [
    ["sportStatus.allSettlementStatus", "All Settlement Status", "All Status"],
    ["global.homeTeamName", "HomeTeam Name", "Home Team"],
    ["global.awayTeamName", "AwayTeam Name", "Away Team"],
    ["sport.userAccount", "Member", "Username"],
    ["sport.orderNo", "Order No", "Order No."],
    ["sport.orderTime", "Order Time", "Bet Time"],
    ["sport.content", "Detail", "Bet Detail"],
    ["constants.winAll1", "Profit\n> 後面接著 Loss，畫面上是 Win/Loss。匯出檔另外改[[17.1#Profit]]", "Win"],
    ["constants.loseAll1", "Loss\n> 英文不變，只補三種譯文", "Loss"],
    ["netAmount", "Profit/Loss\n> 名稱是 netAmount", "Win/Loss"],
    ["global.remark", "Remark", "Remarks"],
    ["sport.rebateAmount、rebateMoney、thirdDebate", "Rebate Amount\n> 畫面在用的有三筆，都要改", "Player Rebate Amount"],
    ["firmCodeOption", "Game selection", "Game"],
    ["updateTime", "Update time", "Settled Time"],
  ], { lead: "第 16、17 章裡要新增一筆的那幾個，投注記錄與投注站投注記錄兩頁的程式都要換。" }),
]

/** 試算表原本就有的字：直接改 → 新增一筆全部換過去 → 新增一筆只換一部分 → Cebuano 翻錯的 */
// prettier-ignore
const SHEET_ITEMS: SpecItem[] = [
  toFileItem("16.1", "只有代理後台在用，直接改", [
    ["B857", "Betting Station Redemption Records", "Station Transfer History"],
    ["B884", "Since Last Login", "Last Active"],
    ["B881", "Registration Time", "Date Registered"],
    ["B730", "Add Code", "Add QR Code"],
    ["B854", "Transfer Out Platform", "Source Station"],
    ["B855", "Transfer In Platform", "Destination Station"],
    ["B858", "Total Transaction Amount", "Total Amount"],
    ["B859", "Total Results", "View Total"],
    ["B786", "Admin top-up", "Manual Credit"],
    ["B731", "Bet Amount (Bet Area)", "Stake Amount (Bet Area)"],
    ["B735", "Win/Lose (no rebate)", "Member Win/Loss"],
    ["B736", "Bet Count\n> 等代理報表先換走，再改這一筆[[17.1#Bet Count]]", "Bets Placed/Count"],
    ["B804", "Actual result (incl. rebate)", "Actual Win/Loss"],
    ["B734", "Actual Win/Loss", "Win/Loss Amount"],
    ["B746", "Created Time", "Date Created"],
    ["B768", "Neg. profit report", "GGR Commission Report"],
    ["B769", "Turnover report", "Turnover Commission Report"],
    ["B770", "Neg. profit plan", "GGR Commission Plan"],
    ["B771", "Turnover plan", "Turnover Commission Plan"],
    ["B727", "Select Negative Profit Commission Plan", "Select GGR Commission Plan"],
  ], { isSheet: true }),
  toFileItem("16.2", "在新分頁新增一筆，代理後台全部換過去", [
    ["P707", "Stake", "Stake Amount"],
    ["B231", "Stake", "Bet Amount"],
    ["B234", "Stake", "Bet Amount"],
    ["tableWinLost", "Winning and Losing Amount", "Win/Loss Amount"],
    ["B232", "Win/Lose", "Win/Loss"],
    ["A117", "Type", "Bet Type"],
    ["Q091", "Please select a game", "All Games"],
    ["P887", "League Name", "League"],
    ["P463", "Total Valid Bet", "Valid Bet Amount"],
  ], { isSheet: true, lead: "這些字玩家網站也在用，直接改會一起變。在新分頁新增一筆放新的字，代理後台用到的每一處都換成新的那一筆，原本那一筆不動。「試算表編號」是原本那一筆的。" }),
  toFileItem("16.3", "在新分頁新增一筆，只換一部分", [
    ["B84", "Bet Amount", "Stake Amount", "代理報表的體育報表，手機版明細與總計的已結算區", "會員報表的體育報表，兩張報表的第三方遊戲報表"],
    ["B732", "Bet Amount (Settled Area)", "Stake Amount (Settled Area)", "代理報表的手機版卡片", "會員報表的手機版卡片"],
    ["B799", "Please select type", "All Types", "三方投注記錄與投注站投注記錄的類型篩選", "佣金提現的新增銀行卡"],
    ["B76", "All", "All Types", "近期注單的類型篩選，投注記錄與投注站投注記錄兩頁", "玩家網站的「全部」"],
    ["A013", "Hint", "Confirmation", "會員充值的確認彈窗", "實名驗證、密碼管理的彈窗，玩家網站"],
    ["B378", "Time", "Settlement Time", "佣金報表兩張報表的欄名與手機版卡片", "各頁的時間篩選，玩家網站"],
    ["P299", "Order Number", "Order No.", "投注記錄、投注站投注記錄、投注站兌換記錄的篩選", "佣金提現，玩家網站"],
  ], { isSheet: true, heads: ["換哪裡", "不要動"], lead: "這些字現在好幾個地方共用同一筆，有的地方要改、有的地方不改。在新分頁新增一筆放新的字，要改的地方換成用新的那一筆，原本那一筆不動。「試算表編號」是原本那一筆的。" }),
  {
    no: "16.5",
    title: "Cebuano 本來就翻錯的",
    blocks: [
      {
        type: "text",
        text: "這幾筆英文不用改，是試算表原有分頁的 Cebuano 那一欄翻錯了意思，直接改那一欄，開放 Cebuano 之前要先改好。\n標「玩家網站也在用」的，改了之後玩家網站下次同步也會一起變對。\n這裡只看過代理後台用到的字，沒有逐筆校對，可能還有別的。",
      },
      {
        type: "table",
        head: [
          "英文",
          "現在 Cebuano",
          "實際意思",
          "改版後 Cebuano",
          "試算表編號",
          "用在哪裡",
        ],
        versions: { now: 1, after: 3 },
        rows: [
          { cells: ["Success", "Napakyas", "失敗", "Malampuson", "B346", "投注站兌換記錄的狀態\n> 失敗也叫 Napakyas，成功與失敗分不出來\n> 玩家網站也在用"] },
          { cells: ["Withdrawal Amount", "Libre nga Paikot", "免費旋轉", "Kantidad sa Pag-withdraw", "Q083", "代理報表的資金報表、佣金提現的表單"] },
          { cells: ["Transfer Amount", "Sulod sa dula", "遊戲裡面", "Kantidad sa Pagbalhin", "B623", "佣金轉帳的金額欄\n> 玩家網站也在用"] },
          { cells: ["Amount", "Gibanabana", "大約、估計", "Kantidad", "B379", "資金明細、佣金明細的金額篩選\n> 玩家網站也在用"] },
          { cells: ["Please enter address", "Palihug pilia ang lungsod", "請選擇城市", "Palihug isulod ang address", "B688", "實名驗證的地址欄\n> 玩家網站也在用"] },
          { cells: ["Rebate", "Rebate sa Ahente", "代理返水", "Rebate", "TR0060", "資金明細的交易類型"] },
          { cells: ["Slot", "Puwang", "空隙", "Slot", "B04", "佣金報表的遊戲類型"] },
          { cells: ["Send Gift Money", "Magpadala og Pula", "送出紅色", "Pagpadala og Regalo", "TR0023", "資金明細的交易類型"] },
          { cells: ["Receive Gift", "Dawat Pula", "收到紅色", "Pagdawat og Regalo", "TR0038", "資金明細的交易類型"] },
          { cells: ["Please select settlement status", "Palihug isulod ang match ID", "請輸入比賽 ID", "Palihug pilia ang kahimtang sa settlement", "B789", "三方投注記錄的狀態篩選\n> 畫面上顯示的是選項 All，現在還看不到這一筆"] },
        ],
      },
      { type: "text", text: "其中三筆的 Filipino 也翻錯了，一起改：" },
      {
        type: "table",
        head: [
          "英文",
          "現在 Filipino",
          "實際意思",
          "改版後 Filipino",
          "試算表編號",
        ],
        versions: { now: 1, after: 3 },
        // prettier-ignore
        rows: [
          { cells: ["Slot", "Puwang", "空隙", "Slot", "B04"] },
          { cells: ["Send Gift Money", "Magpadala ng Pula", "送出紅色", "Pagpapadala ng Regalo", "TR0023"] },
          { cells: ["Receive Gift", "Tanggap Pula", "收到紅色", "Pagtanggap ng Regalo", "TR0038"] },
        ],
      },
    ],
  },
]

/** 只換字不夠、要先動程式的字：拆成兩筆 → 動版面或整句重寫 → 語系檔裡沒有 */
// prettier-ignore
const CODE_ITEMS: SpecItem[] = [
  toFileItem("17.1", "要先拆成兩筆", [
    ["rechargeRecord", "Recharge Record", "Deposit Record", EDIT, "選單與頁名"],
    ["rechargeRecord", "Recharge Record", "Deposit Records", ADD, "充值頁的頁籤"],
    ["withdrawRecord", "Withdrawal record", "Withdrawal Records", ADD, "提現頁的頁籤\n> **不動**　選單與頁名、佣金提現"],
    ["kyc", "Verification Identity", "KYC", ADD, "選單與頁名\n> **不動**　實名驗證表單的標題"],
    ["member", "Username", "No. of Players", `${REUSE}\n> [[15.2#Number of Players]]`, "代理的會員頁的頁名\n> **不動**　列表的欄名 Username"],
    ["agent", "Agent", "Sub-Agents", `${REUSE}\n> [[15.2#Number of Downline Agents]]`, "下級代理頁的頁名\n> **不動**　列表的欄名 Agent"],
    ["subAccount", "Sub-Account Management", "Team Accounts", ADD, "子帳號管理頁的第一個頁籤，與麵包屑的最後一層\n> **不動**　選單與頁名"],
    ["googlevalidCode", "Google CAPTCHA", "Enter 6-digit code", EDIT, "登入頁的提示文字"],
    ["googlevalidCode", "Google CAPTCHA", "2FA QR Code", ADD, "子帳號管理的按鈕"],
    ["global.agentAccount", "Agent Account", "Agent", ADD, "代理的充值彈窗\n> **不動**　佣金報表、佣金提現、代理報表、會員報表，代理的改密碼、改狀態與佣金配置彈窗，代理列表的手機版明細"],
    ["global.agentAccount", "Agent Account", "Account", ADD, "會員的充值彈窗"],
    ["loginPwd", "Login password", "Account Password", ADD, "會員的充值彈窗\n> **不動**　新增代理的表單"],
    ["online", "Online", "Active Status", EDIT, "代理的會員頁與會員列表的欄名"],
    ["online", "Online", "Activated", ADD, "代理的會員頁與會員列表那一欄的值，跟 Offline 一起換[[15.2#Offline]]"],
    ["amountAfter", "Amount after transaction", "Balance", ADD, "資金明細的列表、手機版與匯出檔\n> **不動**　佣金提現"],
    ["amountAfter", "Amount after transaction", "Balance After", ADD, "現金額度報表的列表與匯出檔"],
    ["B736", "Bet Count", "Bets Placed", `${REUSE}\n> [[15.6#Number of bets]]`, "代理報表的手機版明細與總計"],
    ["betNum", "Number of Bets", "Bets Placed/Count", `${EDIT}\n> 名稱是 betNum`, "會員報表的體育報表"],
    ["betNum", "Number of Bets", "Bets Placed", ADD, "會員報表的第三方遊戲報表"],
    ["noteOdd", "Number of Bets", "Settled Bets/Count", `${EDIT}\n> 名稱是 noteOdd`, "會員報表已結算的那一欄"],
    ["noteOdd", "Number of Bets", "Single Bets", `${REUSE}\n> [[15.6#Number of Bets]]`, "代理報表的手機版明細與總計"],
    ["betMoney", "Bet Amount", "Stake Amount", ADD, "代理報表、會員報表的體育報表，手機版明細與總計的投注區\n> **不動**　投注站報表、會員報表電腦版的已結算區、投注記錄與投注站投注記錄"],
    ["all", "All", "All Status", ADD, "三方投注記錄與投注站投注記錄的狀態篩選\n> **不動**　子帳號管理的狀態篩選"],
    ["all", "All", "All Types", `${REUSE}\n> [[16.3#Please select type]]`, "三方投注記錄與投注站投注記錄的類型篩選，打開下拉的第一個選項"],
    ["B382", "Note", "Remarks", `${REUSE}\n> 下級代理頁的 Remarks，名稱是 remark`, "代理列表、投注站兌換記錄、近期注單與投注站近期注單的手機版明細、個人中心、出款彈窗\n> **不動**　佣金提現，玩家網站"],
    ["sport.winMoney", "Win Amount", "Win/Loss", `${REUSE}\n> [[15.12#Profit/Loss]]`, "三方投注記錄的手機版卡片\n> **不動**　串關明細彈窗"],
    ["constants.winAll1", "Profit", "Win/Loss", `${REUSE}\n> [[15.12#Profit/Loss]]`, "近期注單與投注站近期注單的匯出檔。不換的話，欄名只會寫 Win"],
    ["activityMoney", "Event amount", "Promotion Amount", ADD, "代理報表，與代理報表、會員報表的匯出檔\n> **另外**　會員報表的畫面跟紅包金額合成一個字[[17.2#Event amount/packet amount|Bonus Amount]]"],
    ["packetMoney", "packet amount", "Bonus Packet Amount", ADD, "代理報表，與代理報表、會員報表的匯出檔\n> **另外**　會員報表的畫面跟活動金額合成一個字[[17.2#Event amount/packet amount|Bonus Amount]]"],
    ["betsTime", "Time", "Transfer Time", `${EDIT}\n> 名稱是 betsTime`, "投注站兌換記錄"],
    ["betsTime", "Time", "Withdrawal Time", ADD, "提現記錄的列表與匯出檔\n> **不動**　佣金提現"],
    ["global.withdrawType", "Payment method", "Payment Method", ADD, "提現記錄的列表與匯出檔\n> **不動**　佣金提現"],
    ["withdrawAmount", "Withdraw amount", "Requested Amount", `${EDIT}\n> 名稱是 withdrawAmount`, "提現記錄的列表與匯出檔、提現確認彈窗"],
    ["withdrawAmount", "Withdraw amount", "Withdrawal Amount", `${REUSE}\n> [[15.9#Withdrawal amount]]`, "提現表單的欄名"],
    ["withDrawMoney", "Withdrawal amount", "Requested Amount", `${REUSE}\n> 提現記錄那一筆，名稱是 withdrawAmount`, "出款彈窗裡，Withdrawal Amount 小標題下的第一行\n> **另外**　會員報表用的是同一筆，改成別的字[[17.2#Recharge amount/Withdrawal amount → Withdrawal Amount|Withdrawal Amount]]"],
    ["verify", "Real-name authentication", "Start KYC Verification", ADD, "實名驗證頁的按鈕\n> **不動**　充值與提現兩個表單查看 KYC 的彈窗標題"],
  ], { isGrouped: true, heads: ["怎麼做", "換哪裡"], lead: "這些字現在好幾個地方共用同一筆，要變成不同的新字。在新分頁新增一筆，程式換成用新的那一筆。標「用已有的」不用新增，換成那一筆就好。\n順序是先新增、程式換好，最後才改原本那一筆。反過來做，還沒換的地方會先變成錯的字。" }),
  toFileItem("17.2", "要動版面、拿掉或整句重寫", [
    ["B723", "Manual Input", "Account", `${REUSE}\n兩格合成一格，下拉選單拿掉\n> 投注站兌換記錄的篩選用的那一筆 Account，名稱是 accountName`, "代理列表的搜尋欄[[4.1#Manual Input|這一格]]\n會員列表的搜尋欄[[5.1#Manual Input|這一格]]"],
    ["accountNameEmail", "Account/Name/Email", "Enter username, name, email or phone", `${EDIT}\n> 後端的搜尋加上電話之後才換`, "代理列表搜尋欄的提示文字[[4.1#Account/Name/Email|這一格]]"],
    ["B757", "Please enter account/name", "Enter username, name, email or phone", `${REUSE}\n> 代理列表那一筆[[17.2#Account/Name/Email|這一筆]]\n> 後端的搜尋加上電話之後才換`, "會員列表搜尋欄的提示文字[[5.1#Please enter account/name|這一格]]"],
    ["B315", "Select Account", PORTAL_GONE, `${GONE}\n整格下拉選單，跟 Manual Input 那一格一起動`, "代理列表的搜尋欄[[4.1#Select Account|這一格]]\n會員列表的搜尋欄[[5.1#Select Account|這一格]]"],
    ["", "Change password", PORTAL_GONE, `${GONE}\n> 「忘記密碼」的功能上線之後才拿掉`, "代理列表的按鈕[[4.1#Change password|這一顆]]"],
    ["", "Edit Password", PORTAL_GONE, `${GONE}\n> 「忘記密碼」的功能上線之後才拿掉`, "代理列表的手機版明細[[4.1#Edit Password|這一顆]]"],
    ["operate", "Action", PORTAL_GONE, `${GONE}\n> 只拿掉左邊的字，右邊的按鈕留著。這一筆字別頁還在用，不要刪`, "實名驗證頁[[11.5#Action|這一格]]"],
    ["", "Transaction Amount/Fee", "Deposit Amount", `${ADD}\n拆成兩欄的第一欄`, "充值記錄的列表與匯出檔[[11.1#Transaction Amount/Fee → Deposit Amount|第一欄]]\n> **不動**　資金明細、投注站兌換記錄、佣金提現的 Transaction Amount"],
    ["", "Transaction Amount/Fee", "Fee Amount", `${ADD}\n拆成兩欄的第二欄`, "充值記錄的列表與匯出檔[[11.1#Transaction Amount/Fee → Fee Amount|第二欄]]\n> **不動**　出款彈窗的 Fee"],
    ["rechMoney1", "Recharge amount/Withdrawal amount", "Deposit Amount", `${EDIT}\n> 名稱是 rechMoney1\n拆成兩欄的第一欄`, "會員報表的列表，手機版的卡片、明細、總計[[9.1#Recharge amount/Withdrawal amount → Deposit Amount|第一欄]]\n> 匯出檔本來就是兩欄，不用拆，字會跟著換"],
    ["withDrawMoney", "Recharge amount/Withdrawal amount", "Withdrawal Amount", `${EDIT}\n> 名稱是 withDrawMoney\n拆成兩欄的第二欄`, "會員報表的列表，手機版的卡片、明細、總計[[9.1#Recharge amount/Withdrawal amount → Withdrawal Amount|第二欄]]\n> 匯出檔本來就是兩欄，不用拆，字會跟著換\n> **另外**　出款彈窗用的是同一筆，要先換成別的字[[17.1#Withdrawal amount|這一筆]]"],
    ["", "Event amount/packet amount", "Bonus Amount", `${ADD}\n兩個字合成一個\n> 格子裡維持兩個金額，不加總`, "會員報表的列表，手機版的卡片、明細、總計[[9.1#Event amount/packet amount|這一欄]]\n> **另外**　匯出檔維持兩欄，各換各的字[[17.1#Event amount#packet amount|這兩個字]]"],
    ["", "SPORT/ThirdBalance/LockingQuota", "Balance Summary", `${ADD}\n五個字合成一個\n> 格子裡維持三個數字`, "投注站報表的列表與匯出檔[[7.1#SPORT/ThirdBalance/LockingQuota|這一欄]]\n> **不動**　三方投注記錄與投注站投注記錄的 SPORT"],
    ["", "Stake/Bet Amount", "Bet Amount", `${REUSE}\n> 斜線後面的 Bet Amount\n拿掉斜線與前面的 Stake\n> 格子裡維持兩行、每行兩個金額：第一行是系統的幣別，第二行是會員的幣別`, "近期注單與投注站近期注單的列表、手機版明細[[14.1#Stake/Bet Amount|這一欄]]"],
    ["", "Credit Balance: 0", "Current Balance: PHP 0.00", `${ADD}\n多了幣別與兩位小數，數字從藍色改成灰色，位置不動\n> PHP 是示意，照系統的幣別代入`, "會員的充值彈窗[[5.2#Credit Balance: 0|這一行]]\n> **不動**　代理的充值彈窗、充值表單、個人中心"],
    ["", "（現在沒有）", "Authenticator Code", `${ADD}\n多一行標籤`, "登入頁[[3.1#（現在沒有）|標籤]]"],
    ["", "（現在沒有）", "Player Information", `${ADD}\n多一行標題`, "充值表單[[11.2#（現在沒有）|標題]]"],
    ["", "（現在沒有）", "Withdrawal Details", `${ADD}\n多一行標題`, "提現表單[[11.4#（現在沒有）|標題]]"],
    ["", "（現在沒有）", "Account is active and fully operational.", `${ADD}\n多一行說明`, "改代理狀態的彈窗，Normal 底下[[4.4#（現在沒有） → Account is active and fully operational.|這一行]]"],
    ["", "（現在沒有）", "Temporarily suspend account activity.", `${ADD}\n多一行說明`, "改代理狀態的彈窗，Freeze 底下[[4.4#（現在沒有） → Temporarily suspend account activity.|這一行]]"],
    ["", "（現在沒有）", "Permanently disable account access.", `${ADD}\n多一行說明`, "改代理狀態的彈窗，Deactivated 底下[[4.4#（現在沒有） → Permanently disable account access.|這一行]]"],
    ["confirmRechargeForAgent", "Confirm if you are deposite to Affiliate agent001?", "You are about to deposit ₱1,000.00 to affiliate agent001. Please confirm to proceed.", `${EDIT}\n整句重寫，金額與帳號代進去，三種譯文也要留位置\n現在會自動把每個字變大寫，要拿掉\n> ₱ 是示意，照系統的幣別代入`, "代理的充值彈窗[[4.2#Confirm if you are deposite to Affiliate agent001?|確認句]]"],
    ["confirmRechargeForVip", "Confirm if you are deposite to membership 【player001】？", "You are about to deposit ₱1,000.00 to affiliate player001. Please confirm to proceed.", `${EDIT}\n整句重寫，金額與帳號代進去，三種譯文也要留位置\n> ₱ 是示意，照系統的幣別代入`, "會員充值的確認彈窗[[5.3#Confirm if you are deposite to membership 【player001】？|確認句]]"],
    ["confirmLoadFor", "Confirm if you are deposite toplayer001", "You are about to deposit ₱1,000.00 to affiliate player001. Please confirm to proceed.", `${REUSE}\n整句換掉，跟會員充值的確認彈窗同一句\n> [[17.2#Confirm if you are deposite to membership 【player001】？|那一句]]`, "充值表單的確認彈窗[[11.2#Confirm if you are deposite toplayer001|確認句]]"],
    ["confirmWithdrawFor", "Confirm if you are withdrawal to【player001】？", "You are about to withdraw ₱1,000.00 to affiliate player001. Please confirm to proceed.", `${EDIT}\n整句重寫，金額與帳號代進去，三種譯文也要留位置\n> ₱ 是示意，照系統的幣別代入`, "提現表單的確認彈窗[[11.4#Confirm if you are withdrawal to【player001】？|確認句]]"],
  ], { heads: HOW_HEADS, lead: "這些是兩格合成一格、整個拿掉、一欄拆成兩欄、幾個字合成一個、多出一行字，或整句重寫的，光換語系檔沒有用。長相以「換哪裡」指到的那一節為準。" }),
  toFileItem("17.3", "語系檔裡還沒有", [
    ["", "（現在沒有）", "Language Preference", `${ADD}\n選單多一項`, "Account 選單[[1.2#1　搬位置|搬位置]]"],
    ["", "Jackpot", "Jackpot Amount", `${ADD}\n現在寫死在程式裡，改成從語系檔拿`, "三方投注記錄與投注站投注記錄的欄名、手機版明細，共四處"],
    ["", "Jackpot Bonus", "Jackpot Bonus Amount", `${ADD}\n現在寫死在程式裡，改成從語系檔拿`, "三方投注記錄與投注站投注記錄的欄名、手機版明細，共四處"],
    ["", "[主]", "H", `${REUSE}\n> 電腦版主隊前面的 H\n現在寫死成中文`, "近期注單與投注站近期注單的手機版明細"],
    ["", "[客]", "A", `${REUSE}\n> 電腦版客隊前面的 A\n現在寫死成中文`, "近期注單與投注站近期注單的手機版明細"],
    ["", "Location", "Home", `${REUSE}\n> 選單第一項那一筆[[15.1#Main]]\n> 不要用原有分頁的 B10：英文也是 Home，但 Filipino 是 Bahay、Cebuano 是 Balay，意思是房子`, "麵包屑的第一層[[2.2]]\n> **不動**　佣金提現，原有分頁的 P864"],
  ], { heads: HOW_HEADS, lead: "這些字現在直接寫在程式裡，或整個介面都還沒有，都要接到語系檔。\n麵包屑的其他幾層用的是選單、頁籤與欄名現有的字，不用另外新增。" }),
]

/** 改字清單：放進新分頁 → 改原有的分頁 → 要先動程式 */
export const PORTAL_WORDING_FILES: SpecSection[] = [
  {
    no: "15",
    title: "放進試算表的新分頁",
    change: "前端先搬，再換字",
    group: "改字清單",
    summary:
      "這些字現在只放在前端的檔案 src/i18n/en/old.json，三種譯文沒有地方填。改成在同一份試算表開一個代理後台專用的新分頁，開不開得成等管理者回覆[[18.3#8|第 8 題]]。\n· 先搬：程式在用的 578 筆搬進新分頁，名稱照舊，程式不用改。另外 755 筆查不到有地方在用，不搬\n· 再換：照這一章換成新的字，填上三種譯文。有些位置會自動變成大寫開頭，畫面看到 Valid Bet，檔案裡存的是 Valid bet\n· 最後同步：同步工具多讀這個分頁，寫回同一份檔，三種新語言各新增一份。重新打包部署才看得到\n**逐筆改，不要整份取代**：同一個英文在檔案裡可能有好幾筆，只有一部分要改；也有改完的新字剛好是另一筆的舊字，例如 Total recharge 改成 Total Deposit Amount，而原本的 Total Deposit Amount 要改成 Deposit Amount，整份取代會連改兩次。",
    copyNote: "從第 2 到 14 章整理的改字清單，規則以各章為準",
    items: LOCAL_ITEMS,
  },
  {
    no: "16",
    title: "試算表原本就有的字",
    change: "改試算表，再同步",
    group: "改字清單",
    summary:
      "這些字從試算表原有的分頁同步到 src/i18n/en/common.json，直接改檔會被下一次同步蓋掉。要改試算表，同步之後再重新打包部署。「試算表編號」是試算表的第一欄，用它找到那一列。\n· **只有代理後台在用的**：直接改原本那一筆\n· **別的地方也在用的**：原本那一筆不動，在新分頁新增一筆\n直接改的那幾筆，Filipino 與 Cebuano 兩欄現在放的是舊英文的譯文，要一起換，空著的補上；Taglish 還沒有欄位，要新增一欄。前端現在只有 Filipino 的檔，Cebuano 與 Taglish 要各新增一份。",
    copyNote: "從第 2 到 14 章整理的改字清單，規則以各章為準",
    items: SHEET_ITEMS,
  },
  {
    no: "17",
    title: "要先動程式的字",
    change: "工程先改，字才換得上去",
    group: "改字清單",
    summary: "只換字不會對，要跟程式一起改。要新增的都放在試算表的新分頁。",
    copyNote: "從第 2 到 14 章整理的改字清單，規則以各章為準",
    items: [
      ...CODE_ITEMS,
      {
        no: PORTAL_SPLIT_NO,
        title: "同一個字，不同地方改成不同的新字",
        isDigest: true,
        copyNote: "索引，新的字以各頁的那一節為準",
        isBoard: true,
        blocks: PORTAL_SPLIT_BLOCKS,
      },
    ],
  },
]
