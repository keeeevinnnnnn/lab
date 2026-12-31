import type { PortalWordPage } from "./types"

/** 要改的字：資金明細、投注站兌換記錄、現金額度報表 */
// prettier-ignore
export const PORTAL_WORDS_RECORD: PortalWordPage = {
  no: "10",
  title: "三張交易記錄",
  change: "R14 到 R16",
  summary: "只有資金明細有手機版，另外兩頁在手機上只有頁名。",
  crumbNow: "Funds Details",
  crumb: "Home > Transaction History",
  blocks: [
    {
      no: "10.1",
      title: "資金明細（Transaction History）",
      words: [
        { now: "Account Info", after: "Account", also: "出款彈窗、充值記錄的匯出檔" },
        { now: "Amount after transaction", after: "Balance" },
        { now: "Order No", after: "Order No.", also: "投注站兌換記錄、充值記錄的列表與匯出檔，投注記錄與投注站投注記錄的手機版卡片" },
      ],
    },
    {
      no: "10.2",
      title: "投注站兌換記錄（Station Transfer History）",
      crumbNow: "Betting Station Redemption Records",
      crumb: "Home > Station Transfer History",
      words: [
        { now: "Time", after: "Transfer Time" },
        { now: "Transfer Out Platform", after: "Source Station", also: "篩選的提示文字" },
        { now: "Transfer In Platform", after: "Destination Station", also: "篩選的提示文字" },
        { now: "Note", after: "Remarks", also: "代理列表[[4.1#Note]]、近期注單與投注站近期注單的手機版明細、個人中心、出款彈窗，各頁都要換過去" },
        { now: "Order No", after: "Order No.", also: "資金明細、充值記錄的列表與匯出檔，投注記錄與投注站投注記錄的手機版卡片" },
        { now: "Contains sub Affiliate data", after: "Contains Sub-Agent Data", also: "代理報表三個頁籤的篩選" },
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
        { now: "Order Number", after: "Order No.", also: "提現記錄的列表與匯出檔[[11.4#Order Number]]" },
        { now: "Amount before transaction", after: "Balance Before" },
        { now: "Transaction amount", after: "Transaction Amount", also: "篩選的提示文字" },
        { now: "Amount after transaction", after: "Balance After" },
      ],
    },
  ],
}

/** 提現記錄的兩個金額為什麼先不要改 */
const WITHDRAW_HOLD =
  "照運營的表格改，意思會剛好相反：實際出款的變成「申請的」，申請的變成「已經提出去的」。提現確認彈窗的這兩行、出款彈窗實際出款的那一行，也先不要改[[18.1#4|第 4 題]]"

/** 要改的字：充值、提現、實名驗證 */
// prettier-ignore
export const PORTAL_WORDS_CASHIER: PortalWordPage = {
  no: "11",
  title: "充值、提現與實名驗證",
  change: "R17 到 R19",
  summary: "手機版只有頁名與頁籤。提現這個頁籤，投注站有提現權限才看得到。\n充值頁與提現頁的第二個頁籤，下面叫充值表單、提現表單。",
  crumbNow: "Recharge Record",
  crumb: "Home > Deposit Record",
  blocks: [
    {
      no: "11.1",
      title: "充值記錄",
      unseen: ["匯出檔的帳號叫 Account，不是 Username"],
      words: [
        { now: "Recharge Record", after: "Deposit Records", look: "tab" },
        { now: "Recharge", after: "Deposit", look: "tab", also: "停在這個頁籤時的頁名、代理列表手機版明細的按鈕、代理充值彈窗的標題[[4.2#Recharge]]" },
        { now: "Recharge Time", after: "Deposit Time" },
        { now: "Order No", after: "Order No.", also: "資金明細、投注站兌換記錄，投注記錄與投注站投注記錄的手機版卡片" },
        { now: "Transaction Amount/Fee", after: "Deposit Amount\nFee Amount", more: "一欄拆成兩欄，匯出檔也要拆" },
        { now: "Total number of top-ups", after: "Deposit Count" },
        { now: "Top up Bonus", after: "Deposit Bonus" },
        { now: "Total recharge", after: "Total Deposit Amount" },
        { now: "Remark", after: "Remarks", also: "近期注單的列表[[14.1#Remark]]、實名驗證表單" },
      ],
    },
    {
      no: "11.2",
      title: "充值表單",
      crumbNow: "Recharge",
      crumb: "Home > Deposit Record > Deposit",
      unseen: ["按下 Submit 後的確認彈窗，Confirm if you are deposite to 那一句不改"],
      words: [
        { now: "", after: "Player Information", look: "title", more: "表單現在沒有標題，要多一行" },
        { now: "Recharge Amount", after: "Deposit Amount", also: "按下 Submit 後的確認彈窗、代理與會員的充值彈窗、代理報表" },
      ],
    },
    {
      no: "11.3",
      title: "實名認證的欄位（三個地方共用）",
      lead: "充值表單、提現表單、實名驗證頁共用，改一次一起變。實名驗證頁只有手機驗證。",
      crumbNow: "Recharge",
      crumb: "Home > Deposit Record > Deposit",
      words: [
        { now: "Real Name", after: "Full Name", also: "出款彈窗" },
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
            { when: "沒有驗證，或驗證被拒絕", now: "Not vertified", after: "Not Verified" },
            { when: "驗證通過", now: "Approved", after: "Approved" },
            { when: "其他五種", now: "Review pending、Verification failed、Additional Info、Under Review、Pending Review", after: "Review pending、Verification failed、Additional Info、Under Review、Pending Review" },
          ],
          also: "會員列表的 Not vertified[[5.1#KYC Status]]",
        },
        { now: "Select verification method", after: "Verification Method" },
        { now: "Mobile phone verification", after: "Mobile OTP", look: "value" },
        { now: "Mobile Verification Code", after: "Mobile OTP" },
        { now: "Verification code check", after: "Verify Code" },
        { now: "Real name authentication information", after: "ID Verification Details" },
      ],
    },
    {
      no: "11.4",
      title: "提現記錄",
      crumbNow: "Withdrawal Record",
      crumb: "Home > Withdrawal Record",
      contents: ["**Player ID**：會員帳號，格子裡前面有「Member full name：」"],
      words: [
        { now: "Withdrawal record", after: "Withdrawal Records", look: "tab" },
        { now: "Withdraw State", after: "Withdrawal Status" },
        { now: "Time", after: "Withdrawal Time" },
        { now: "Order Number", after: "Order No.", also: "現金額度報表[[10.3#Order Number]]" },
        { now: "User Info", after: "Player ID" },
        { now: "Actual Withdrawal Amount", after: "Requested Amount", hold: WITHDRAW_HOLD },
        { now: "Withdraw amount", after: "Amount Withdrawn", hold: WITHDRAW_HOLD },
        { now: "Payment method", after: "Payment Method" },
        { now: "Risk control Remarks", after: "Risk Control Remarks" },
        { now: "Total Withdrawn", after: "Total Withdrawal Amount" },
      ],
    },
    {
      no: "11.5",
      title: "提現表單",
      crumbNow: "Withdraw",
      crumb: "Home > Withdrawal Record > Withdraw",
      contents: ["**Turnover Requirement**：流水不夠時要扣掉的錢，不是要求的流水"],
      words: [
        { now: "", after: "Withdrawal Details", look: "title", more: "表單現在沒有標題，要多一行" },
        { now: "Withdraw amount", after: "Withdrawal Amount", hold: "跟提現記錄的兩個金額一起定，按下 Submit 後的確認彈窗也是[[18.1#4|第 4 題]]" },
        { now: "User balance", after: "Available Balance" },
        { now: "Turnover check", after: "Turnover Requirement", also: "按下 Submit 後的確認彈窗、查看流水的彈窗" },
      ],
    },
    {
      no: "11.6",
      title: "實名驗證（KYC）",
      crumbNow: "Verification Identity",
      crumb: "Home > KYC",
      words: [
        { now: "Real-name authentication", after: "Start KYC Verification", look: "button" },
        { now: "Action", after: "", more: "只拿掉左邊的 Action，右邊的按鈕留著。這一筆字別頁還在用，不要刪" },
      ],
    },
  ],
}
