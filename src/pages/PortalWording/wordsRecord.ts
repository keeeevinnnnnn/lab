import type { PortalWord, PortalWordPage } from "./types"

/** 要改的字：資金明細、投注站兌換記錄、現金額度報表 */
// prettier-ignore
export const PORTAL_WORDS_RECORD: PortalWordPage = {
  no: "10",
  title: "三張交易記錄",
  change: "R14 到 R16",
  summary: "",
  crumbNow: "Funds Details",
  crumb: "Home > Transaction History",
  blocks: [
    {
      no: "10.1",
      title: "資金明細（Transaction History）",
      words: [
        { now: "Account Info", after: "Account" },
        { now: "Amount after transaction", after: "Balance" },
        { now: "Order No", after: "Order No." },
      ],
    },
    {
      no: "10.2",
      title: "投注站兌換記錄（Station Transfer History）",
      crumbNow: "Betting Station Redemption Records",
      crumb: "Home > Station Transfer History",
      lead: "Source Station 與 Destination Station 下拉的第一項，維持 Platform。\n這一頁與 Balance Ledger 在手機上只有頁名。",
      words: [
        { now: "Time", after: "Transfer Time" },
        { now: "Transfer Out Platform", after: "Source Station" },
        { now: "Transfer In Platform", after: "Destination Station" },
        { now: "Note", after: "Remarks" },
        { now: "Order No", after: "Order No." },
        { now: "Contains sub Affiliate data", after: "Contains Sub-Agent Data" },
        { now: "Total Transaction Amount", after: "Total Amount" },
        { now: "Total Results", after: "View Total", look: "button" },
      ],
    },
    {
      no: "10.3",
      title: "現金額度報表（Balance Ledger）",
      crumbNow: "Cash Balance Report",
      crumb: "Home > Balance Ledger",
      words: [
        { now: "Order Number", after: "Order No." },
        { now: "Amount before transaction", after: "Balance Before" },
        { now: "Transaction amount", after: "Transaction Amount" },
        { now: "Amount after transaction", after: "Balance After" },
      ],
    },
  ],
}

/** 實名認證的五列，充值表單、提現表單、實名驗證頁是同一份程式 */
// prettier-ignore
const VERIFY_WORDS: PortalWord[] = [
  { now: "Real Name", after: "Full Name" },
  {
    now: "Account Status", after: "Account Status",
    cases: [
      { when: "正常", now: "Normal", after: "Normal" },
      { when: "凍結", now: "Freeze", after: "Freeze" },
      { when: "停用", now: "Deactivate", after: "Deactivated" },
      { when: "禁止投注", now: "banBet", after: "banBet" },
      { when: "審核中", now: "Under Review", after: "Under Review" },
    ],
  },
  {
    now: "Verification Identity Status", after: "KYC Status",
    cases: [
      { when: "沒有驗證", now: "Not vertified", after: "Not Verified" },
      { when: "驗證通過", now: "Approved", after: "Approved" },
      { when: "其他五種，驗證被拒絕顯示 Pending Review", now: "Review pending、Verification failed、Additional Info、Under Review、Pending Review", after: "Review pending、Verification failed、Additional Info、Under Review、Pending Review" },
    ],
  },
  { now: "Mobile Verification Code", after: "Mobile OTP" },
  { now: "Verification code check", after: "Verify Code" },
]
/** 驗證狀態的每一種，後端回的是哪個數字 */
const VERIFY_NUMBERS =
  "**KYC Status**：後端回的數字 0 沒有驗證、1 通過、2 等審核、3 失敗、5 補資料、6 等複審、7 被拒絕"
/** 充值與提現兩個表單多出來的標題，放哪裡、長什麼樣 */
const TITLE_MORE =
  "表單現在沒有標題，要多一行：放在表格上面靠左，樣式照實名驗證頁既有的小標題"

/** 選驗證方式的那一列，實名驗證頁沒有 */
const METHOD_WORDS: PortalWord[] = [
  { now: "Select verification method", after: "Verification Method" },
  { now: "Mobile phone verification", after: "Mobile OTP", look: "value" },
  {
    now: "Real name authentication information",
    after: "ID Verification Details",
  },
]

/** 要改的字：充值、提現、實名驗證 */
// prettier-ignore
export const PORTAL_WORDS_CASHIER: PortalWordPage = {
  no: "11",
  title: "充值、提現與實名驗證",
  change: "R17 到 R19",
  summary: "提現這個頁籤，投注站有提現權限才看得到。",
  crumbNow: "Recharge Record",
  crumb: "Home > Deposit Record",
  blocks: [
    {
      no: "11.1",
      title: "充值記錄",
      lead: "充值頁與提現頁在手機上只有頁名與頁籤。\nState 那一欄的狀態名稱是 Top up successfully、Recharge failed 這些。",
      unseen: ["匯出檔也要拆成兩欄，帳號那一欄從 Account Info 改成 Account"],
      sames: ["State 的狀態名稱都不改"],
      words: [
        { now: "Recharge Record", after: "Deposit Records", look: "tab" },
        { now: "Recharge", after: "Deposit", look: "tab" },
        { now: "Recharge Time", after: "Deposit Time" },
        { now: "Order No", after: "Order No." },
        { now: "Transaction Amount/Fee", after: "Deposit Amount\nFee Amount", more: "一欄拆成兩欄" },
        { now: "Total number of top-ups", after: "Deposit Count" },
        { now: "Top up Bonus", after: "Deposit Bonus" },
        { now: "Total recharge", after: "Total Deposit Amount" },
        { now: "Remark", after: "Remarks" },
      ],
    },
    {
      no: "11.2",
      title: "充值表單",
      name: "充值頁的 Deposit 頁籤",
      crumbNow: "Recharge",
      crumb: "Home > Deposit Record > Deposit",
      wordContents: [VERIFY_NUMBERS],
      words: [
        { now: "", after: "Player Information", look: "title", more: TITLE_MORE },
        ...VERIFY_WORDS,
        ...METHOD_WORDS,
        { now: "Recharge Amount", after: "Deposit Amount" },
        { now: "Alert", after: "Confirmation", look: "title" },
        { now: "Confirm if you are deposite toplayer001", after: "You are about to deposit ₱1,000.00 to player player001. Please confirm to proceed.", look: "line", more: "改成整句帶金額與帳號，₱ 照系統的幣別代入", moreLine: "確認那句的 ₱ 跟著系統的幣別" },
      ],
    },
    {
      no: "11.3",
      title: "提現記錄",
      crumbNow: "Withdrawal Record",
      crumb: "Home > Withdrawal Record",
      contents: [
        "**Amount Withdrawn** 是實際出款，**Requested Amount** 是會員申請",
      ],
      wordContents: [
        "**Player ID**：會員帳號，格子裡前面有「Member full name：」",
      ],
      words: [
        { now: "Withdrawal record", after: "Withdrawal Records", look: "tab" },
        { now: "Withdraw State", after: "Withdrawal Status" },
        { now: "Time", after: "Withdrawal Time" },
        { now: "Order Number", after: "Order No." },
        { now: "User Info", after: "Player ID" },
        { now: "Actual Withdrawal Amount", after: "Amount Withdrawn" },
        { now: "Withdraw amount", after: "Requested Amount" },
        { now: "Payment method", after: "Payment Method" },
        { now: "Risk control Remarks", after: "Risk Control Remarks" },
        { now: "Total Withdrawn", after: "Total Withdrawal Amount" },
      ],
    },
    {
      no: "11.4",
      title: "提現表單",
      name: "提現頁的 Withdraw 頁籤",
      crumbNow: "Withdraw",
      crumb: "Home > Withdrawal Record > Withdraw",
      sames: ["按 View details 開的彈窗，欄名 Need bet money 不變"],
      wordContents: [VERIFY_NUMBERS],
      words: [
        { now: "", after: "Withdrawal Details", look: "title", more: TITLE_MORE },
        ...VERIFY_WORDS,
        ...METHOD_WORDS,
        { now: "Withdraw amount", after: "Withdrawal Amount" },
        { now: "User balance", after: "Available Balance" },
        { now: "Turnover check", after: "Turnover Deduction" },
        { now: "Actual Withdrawal Amount", after: "Amount Withdrawn" },
        { now: "Alert", after: "Confirmation", look: "title" },
        { now: "Confirm if you are withdrawal to【player001】？", after: "You are about to withdraw ₱1,000.00 to player player001. Please confirm to proceed.", look: "line", more: "改成整句帶金額與帳號，₱ 照系統的幣別代入。句子裡放會員申請的金額。下面三行依序是 Requested Amount、Turnover Deduction、Amount Withdrawn，金額不變", moreLine: "確認那句的 ₱ 跟著系統的幣別，金額放會員申請的，不是實際出款" },
      ],
    },
    {
      no: "11.5",
      title: "實名驗證（KYC）",
      crumbNow: "Verification Identity",
      crumb: "Home > KYC",
      lead: "手機版只有頁名，沒有表單。",
      wordContents: [VERIFY_NUMBERS],
      words: [
        ...VERIFY_WORDS,
        { now: "Real-name authentication", after: "Start KYC Verification", look: "button" },
        { now: "Action", after: "", more: "只拿掉左邊的 Action，右邊的按鈕留著", code: "這一筆字別頁還在用，不要刪" },
      ],
    },
  ],
}
