import type { PortalWordPage } from "./types"

/** 要改的字：資金明細、投注站兌換記錄、現金額度報表 */
// prettier-ignore
export const PORTAL_WORDS_RECORD: PortalWordPage = {
  no: "10",
  title: "三張交易記錄",
  change: "R14 到 R16",
  summary: "資金明細、投注站兌換記錄、現金額度報表，各一張表。三頁的選單與頁名都改了[[2.2]]。",
  crumbNow: "Funds Details",
  crumb: "Home > Transaction History",
  blocks: [
    {
      no: "10.1",
      title: "資金明細（Transaction History）",
      lead: "運營文件 R14。",
      words: [
        { now: "Account Info", after: "Account" },
        { now: "Amount after transaction", after: "Balance", note: "現金額度報表的同一個字要改成 Balance After，要分開。運營看到的舊字：Trading amount" },
        { now: "Order No", after: "Order No.", note: "運營寫在篩選那一段，列表的欄名用同一個字。充值記錄、投注記錄的手機版也會一起變" },
      ],
    },
    {
      no: "10.2",
      title: "投注站兌換記錄（Station Transfer History）",
      lead: "運營文件 R15。",
      crumbNow: "Betting Station Redemption Records",
      crumb: "Home > Station Transfer History",
      words: [
        { now: "Time", after: "Transfer Time", note: "提現記錄的同一個字要改成 Withdrawal Time，要分開" },
        { now: "Transfer Out Platform", after: "Source Station", note: "列表的欄名。篩選的名稱與提示文字也是這個字，會一起變" },
        { now: "Transfer In Platform", after: "Destination Station", note: "列表的欄名。篩選的名稱與提示文字也是這個字，會一起變" },
        { now: "Note", after: "Remarks" },
        { now: "Order No", after: "Order No.", note: "列表的欄名。篩選的訂單號現在是 Order Number，也改成 Order No." },
        { now: "Contains sub Affiliate data", after: "Contains Sub-Agent Data", note: "篩選的勾選框。代理報表的篩選也會一起變" },
        { now: "Total Transaction Amount", after: "Total Amount", note: "列表上方的總計" },
        { now: "Total Results", after: "View Total", look: "button", note: "總計旁邊，按了才算總計" },
      ],
    },
    {
      no: "10.3",
      title: "現金額度報表（Balance Ledger）",
      lead: "運營文件 R16。",
      crumbNow: "Cash Balance Report",
      crumb: "Home > Balance Ledger",
      words: [
        { now: "Order Number", after: "Order No." },
        { now: "Amount before transaction", after: "Balance Before" },
        { now: "Transaction amount", after: "Transaction Amount", note: "列表的欄名。篩選的名稱與提示文字也是這個字，會一起變" },
        { now: "Amount after transaction", after: "Balance After", note: "資金明細的同一個字要改成 Balance，要分開。運營看到的舊字：Trading amount" },
      ],
    },
  ],
}

/** 要改的字：充值、提現、實名驗證 */
// prettier-ignore
export const PORTAL_WORDS_CASHIER: PortalWordPage = {
  no: "11",
  title: "充值、提現與實名驗證",
  change: "R17 到 R19",
  summary: "充值頁有兩個頁籤：充值記錄、充值；提現頁也是：提現記錄、提現。後面把第二個頁籤叫充值表單、提現表單。實名認證那幾欄三頁共用，只寫一次。",
  crumbNow: "Recharge Record",
  crumb: "Home > Deposit Record",
  blocks: [
    {
      no: "11.1",
      title: "充值記錄",
      lead: "運營文件 R17 · Deposit Records。",
      words: [
        { now: "Recharge Record", after: "Deposit Records", look: "tab", note: "頁籤用複數，選單與頁名用單數 Deposit Record，要分開成兩個字" },
        { now: "Recharge", after: "Deposit", look: "tab" },
        { now: "Recharge Time", after: "Deposit Time" },
        { now: "Transaction Amount/Fee", after: "Deposit Amount\nFee Amount", note: "**不只換字**：一欄拆成兩欄" },
        { now: "Total number of top-ups", after: "Deposit Count" },
        { now: "Top up Bonus", after: "Deposit Bonus" },
        { now: "Total recharge", after: "Total Deposit Amount" },
      ],
    },
    {
      no: "11.2",
      title: "充值表單",
      lead: "運營文件 R17 · Deposit。",
      crumbNow: "Recharge",
      crumb: "Home > Deposit Record > Deposit",
      words: [
        { now: "", after: "Player Information", look: "title", note: "**不只換字**：表單現在沒有標題，要多一行" },
        { now: "Recharge Amount", after: "Deposit Amount" },
      ],
    },
    {
      no: "11.3",
      title: "實名認證的欄位（三頁共用）",
      lead: "充值表單、提現表單、實名驗證頁共用這些欄位，改一次三頁一起變。只有實名驗證頁少了驗證方式與 ID Verification Details 這兩列，那一頁只有手機驗證。運營在 R17、R18、R19 各寫了一次，內容一致。",
      crumbNow: "Recharge",
      crumb: "Home > Deposit Record > Deposit",
      words: [
        { now: "Real Name", after: "Full Name" },
        { now: "Verification Identity Status", after: "KYC Status" },
        { now: "Not vertified", after: "Not Verified", look: "value", note: "會員列表也會一起變" },
        { now: "Select verification method", after: "Verification Method" },
        { now: "Mobile Verification Code", after: "Mobile OTP" },
        { now: "Verification code check", after: "Verify Code" },
        { now: "Real name authentication information", after: "ID Verification Details" },
        { now: "Mobile phone verification", after: "Mobile OTP", look: "value", note: "驗證方式的其中一個選項，運營只在 R19 的版面那一段寫到" },
      ],
    },
    {
      no: "11.4",
      title: "提現記錄",
      lead: "運營文件 R18 · Withdrawal Records。",
      crumbNow: "Withdrawal Record",
      crumb: "Home > Withdrawal Record",
      words: [
        { now: "Withdrawal record", after: "Withdrawal Records", look: "tab", note: "頁籤用複數，選單與頁名用單數 Withdrawal Record，要分開成兩個字" },
        { now: "Withdraw State", after: "Withdrawal Status", note: "篩選" },
        { now: "Time", after: "Withdrawal Time", note: "投注站兌換記錄的同一個字要改成 Transfer Time，要分開。運營看到的舊字：Recharge Time" },
        { now: "Order Number", after: "Order No." },
        { now: "User Info", after: "Player ID", note: "格子裡是「Member full name：帳號」，不是 ID" },
        { now: "Actual Withdrawal Amount", after: "Requested Amount", note: "**名字跟內容對不上**：這一欄是實際出款的金額，新名字的意思是申請的金額。提現確認彈窗與出款彈窗也會一起變。運營看到的舊字：Transaction Amount" },
        { now: "Withdraw amount", after: "Amount Withdrawn", note: "**名字跟內容對不上**：這一欄是會員申請的金額，新名字的意思是已經提出去的金額" },
        { now: "Payment method", after: "Payment Method" },
        { now: "Risk control Remarks", after: "Risk Control Remarks" },
        { now: "Total Withdrawn", after: "Total Withdrawal Amount" },
      ],
    },
    {
      no: "11.5",
      title: "提現表單",
      lead: "運營文件 R18 · Withdraw。",
      crumbNow: "Withdraw",
      crumb: "Home > Withdrawal Record > Withdraw",
      words: [
        { now: "", after: "Withdrawal Details", look: "title", note: "**不只換字**：表單現在沒有標題，要多一行" },
        { now: "Withdraw amount", after: "Withdrawal Amount", note: "運營的表格沒有列到這一欄，新字取自參考圖。現在跟提現記錄的欄位是同一個字，不拆開會一起變成 Amount Withdrawn。按下送出後的確認彈窗也用這個字" },
        { now: "User balance", after: "Available Balance" },
        { now: "Turnover check", after: "Turnover Requirement" },
      ],
    },
    {
      no: "11.6",
      title: "實名驗證（KYC）",
      lead: "運營文件 R19。",
      crumbNow: "Verification Identity",
      crumb: "Home > KYC",
      words: [
        { now: "Real-name authentication", after: "Start KYC Verification", look: "button", note: "充值頁查看 KYC 的彈窗標題現在用同一個字，要分開，不跟著變" },
        { now: "Action", after: "", note: "**不只換字**：只拿掉左邊的 Action，右邊的按鈕留著，按鈕本身已經說明用途。充值表單與提現表單也有一樣的 Action，那兩個留著，跟其他頁一起變成 Manage" },
      ],
    },
  ],
}
