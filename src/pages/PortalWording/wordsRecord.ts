import type { PortalWordPage } from "./types"
import { PORTAL_ACTION_ALSO } from "./wordsAccount"

/** 要改的字：資金明細、投注站兌換記錄、現金額度報表 */
// prettier-ignore
export const PORTAL_WORDS_RECORD: PortalWordPage = {
  no: "10",
  title: "三張交易記錄",
  change: "R14 到 R16",
  summary: "資金明細（R14）、投注站兌換記錄（R15）、現金額度報表（R16），各一張表。只有資金明細有手機版，另外兩頁在手機上只看得到頁名。",
  crumbNow: "Funds Details",
  crumb: "Home > Transaction History",
  blocks: [
    {
      no: "10.1",
      title: "資金明細（Transaction History）",
      words: [
        { now: "Account Info", after: "Account", note: "充值記錄的匯出檔也用這一筆，畫面上的同一欄叫 Username", also: "出款彈窗、充值記錄的匯出檔" },
        { now: "Amount after transaction", after: "Balance", note: "現金額度報表的同一筆字要改成 Balance After，要分開。運營看到的舊字：Trading amount" },
        { now: "Order No", after: "Order No.", note: "運營寫在篩選那一段，列表的欄名用同一筆字", also: "投注站兌換記錄、充值記錄的列表與匯出檔，投注記錄與投注站投注記錄的手機版卡片" },
      ],
    },
    {
      no: "10.2",
      title: "投注站兌換記錄（Station Transfer History）",
      crumbNow: "Betting Station Redemption Records",
      crumb: "Home > Station Transfer History",
      words: [
        { now: "Time", after: "Transfer Time", note: "提現記錄的同一筆字要改成 Withdrawal Time，要分開" },
        { now: "Transfer Out Platform", after: "Source Station", note: "下拉的第一個選項是 Platform，其他才是各投注站，維持原樣[[19.2#24|第 24 條]]", also: "篩選的名稱與提示文字" },
        { now: "Transfer In Platform", after: "Destination Station", also: "篩選的名稱與提示文字" },
        { now: "Note", after: "Remarks", note: "換成用下級代理頁已經在用的 Remarks 那一筆。不要直接改 Note，佣金提現和玩家網站還在用" },
        { now: "Order No", after: "Order No.", note: "列表的欄名。篩選的訂單號現在是 Order Number，是另一筆字，也改成 Order No.", also: "資金明細、充值記錄的列表與匯出檔，投注記錄與投注站投注記錄的手機版卡片" },
        { now: "Contains sub Affiliate data", after: "Contains Sub-Agent Data", also: "代理報表三個頁籤的篩選[[8.1]]" },
        { now: "Total Transaction Amount", after: "Total Amount" },
        { now: "Total Results", after: "View Total", look: "button", note: "按了才算總計" },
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
        { now: "Transaction amount", after: "Transaction Amount", also: "篩選的名稱與提示文字" },
        { now: "Amount after transaction", after: "Balance After", note: "資金明細的同一筆字要改成 Balance，要分開。運營看到的舊字：Trading amount" },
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
  summary: "充值頁（R17）有兩個頁籤：充值記錄、充值；提現頁（R18）也是：提現記錄、提現，提現這個頁籤要投注站有提現權限才看得到。後面把第二個頁籤叫充值表單、提現表單。\n實名認證那幾欄，加上實名驗證頁（R19）共三個地方在用，只寫一次。\n這幾頁手機版沒有內容，只有頁名與頁籤。",
  crumbNow: "Recharge Record",
  crumb: "Home > Deposit Record",
  blocks: [
    {
      no: "11.1",
      title: "充值記錄",
      decided: ["欄名 State 與每一種狀態的字運營沒有列到，維持原樣[[19.2#21|第 21 條]]"],
      words: [
        { now: "Recharge Record", after: "Deposit Records", look: "tab", note: "頁籤用複數，選單與頁名用單數 Deposit Record，要分開成兩個字" },
        { now: "Recharge", after: "Deposit", look: "tab", also: "停在這個頁籤時的頁名、代理列表手機版明細的按鈕、代理充值彈窗的標題[[4.2#Recharge]]" },
        { now: "Recharge Time", after: "Deposit Time" },
        { now: "Order No", after: "Order No.", note: "運營沒有寫這一欄，跟資金明細是同一筆字", also: "資金明細、投注站兌換記錄，投注記錄與投注站投注記錄的手機版卡片" },
        { now: "Transaction Amount/Fee", after: "Deposit Amount\nFee Amount", note: "**不只換字**：一欄拆成兩欄，匯出檔也是合成一欄，要一起拆。\nFee 放的數字是不是手續費，要後端確認[[18.3#19|第 19 題]]" },
        { now: "Total number of top-ups", after: "Deposit Count" },
        { now: "Top up Bonus", after: "Deposit Bonus" },
        { now: "Total recharge", after: "Total Deposit Amount" },
        { now: "Remark", after: "Remarks", note: "運營沒有寫這一欄。別頁都叫 Remarks，一起改[[19.3#35|第 35 條]]", also: "近期注單的列表[[14.1#Remark]]、實名驗證表單" },
      ],
    },
    {
      no: "11.2",
      title: "充值表單",
      crumbNow: "Recharge",
      crumb: "Home > Deposit Record > Deposit",
      decided: [
        "按下 Submit 後的確認彈窗，那一句 Confirm if you are deposite to 維持原樣[[19.2#22|第 22 條]]",
        "Credit Balance 是登入的人自己的可用額度，維持原字",
      ],
      words: [
        { now: "", after: "Player Information", look: "title", note: "**不只換字**：表單現在沒有標題，要多一行" },
        { now: "Recharge Amount", after: "Deposit Amount", also: "按下 Submit 後的確認彈窗、代理與會員的充值彈窗、代理報表" },
      ],
    },
    {
      no: "11.3",
      title: "實名認證的欄位（三個地方共用）",
      lead: "充值表單、提現表單、實名驗證頁共用這些欄位，改一次三個地方一起變。\n充值與提現表單：選手機驗證（預設）出現 Mobile OTP 與 Verify Code，選證件驗證換成 ID Verification Details 與 Verification Result。\n實名驗證頁只有手機驗證，沒有 Verification Method、ID Verification Details、Verification Result 這三列。",
      crumbNow: "Recharge",
      crumb: "Home > Deposit Record > Deposit",
      decided: ["停用的帳號在這三個地方寫 Deactivate，跟列表一起改成 Deactivated[[19.3#32|第 32 條]]"],
      words: [
        { now: "Real Name", after: "Full Name", note: "出款彈窗裡，上面緊接著一列 Member full name，放的是帳號，兩列看起來會是同一個東西", also: "出款彈窗" },
        {
          now: "Account Status", after: "Account Status", note: "banBet 是禁止投注，運營沒有寫到，維持原樣[[19.2#21|第 21 條]]",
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
        { now: "Mobile phone verification", after: "Mobile OTP", look: "value", note: "驗證方式的其中一個選項，運營只在 R19 的版面那一段寫到" },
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
      words: [
        { now: "Withdrawal record", after: "Withdrawal Records", look: "tab", note: "頁籤用複數，選單與頁名用單數 Withdrawal Record，要分開成兩個字" },
        { now: "Withdraw State", after: "Withdrawal Status", note: "只有篩選的名稱，列表的 Status 不變" },
        { now: "Time", after: "Withdrawal Time", note: "投注站兌換記錄的同一筆字要改成 Transfer Time，要分開。運營文件寫的舊字是 Recharge Time，線上沒有出現過" },
        { now: "Order Number", after: "Order No.", also: "現金額度報表[[10.3#Order Number]]" },
        { now: "User Info", after: "Player ID", note: "格子裡是「Member full name：帳號」，不是 ID" },
        { now: "Actual Withdrawal Amount", after: "Requested Amount", note: "**名字跟內容對不上**：這一欄是實際出款的金額，新名字的意思是申請的金額。運營看到的舊字：Transaction Amount", also: "提現確認彈窗、出款彈窗" },
        { now: "Withdraw amount", after: "Amount Withdrawn", note: "**名字跟內容對不上**：這一欄是會員申請的金額，新名字的意思是已經提出去的金額" },
        { now: "Payment method", after: "Payment Method", note: "佣金提現用同一筆字，要分開，不跟著變" },
        { now: "Risk control Remarks", after: "Risk Control Remarks" },
        { now: "Total Withdrawn", after: "Total Withdrawal Amount" },
      ],
    },
    {
      no: "11.5",
      title: "提現表單",
      crumbNow: "Withdraw",
      crumb: "Home > Withdrawal Record > Withdraw",
      decided: ["Turnover check 照運營寫的換成 Turnover Requirement。這一格是流水不夠時要扣掉的錢，不是要求的流水[[19.1#7|第 7 條]]"],
      words: [
        { now: "", after: "Withdrawal Details", look: "title", note: "**不只換字**：表單現在沒有標題，要多一行" },
        { now: "Withdraw amount", after: "Withdrawal Amount", note: "運營的表格沒有列到這一欄，新字取自參考圖。現在跟提現記錄的欄位是同一筆字，不拆開會一起變成 Amount Withdrawn", also: "按下 Submit 後的確認彈窗" },
        { now: "User balance", after: "Available Balance" },
        { now: "Turnover check", after: "Turnover Requirement", also: "按下 Submit 後的確認彈窗、查看流水的彈窗" },
      ],
    },
    {
      no: "11.6",
      title: "實名驗證（KYC）",
      crumbNow: "Verification Identity",
      crumb: "Home > KYC",
      decided: ["充值與提現表單的 Action 留著，跟其他頁一起變成 Manage[[19.3#28|第 28 條]]"],
      words: [
        { now: "Real-name authentication", after: "Start KYC Verification", look: "button", note: "充值與提現表單查看 KYC 的彈窗，標題用同一筆字，要分開，不跟著變" },
        { now: "Action", after: "", note: `**不只換字**：只拿掉左邊的 Action，右邊的按鈕留著，按鈕本身已經說明用途。不要直接刪這一筆字，${PORTAL_ACTION_ALSO}還在用` },
      ],
    },
  ],
}
