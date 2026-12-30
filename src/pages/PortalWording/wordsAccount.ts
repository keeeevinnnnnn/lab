import type { PortalWordPage } from "./types"

/** 要改的字：選單與麵包屑 */
// prettier-ignore
export const PORTAL_WORDS_SHELL: PortalWordPage = {
  no: "2",
  title: "選單、麵包屑與共同規則",
  change: "每一頁都適用",
  summary: "每一頁都適用的事，後面各章只講那一頁要改的字。",
  crumbNow: "",
  crumb: "",
  blocks: [
    {
      no: "2.2",
      title: "選單改名",
      lead: "七個選單改名。頁面標題跟選單用同一個字，一起改。",
      words: [
        { now: "Invitation Code Generator", after: "Invitation Codes", look: "menu" },
        { now: "Agent Report", after: "Agent Performance Report", look: "menu", note: "運營看到的舊字：Delegate Report" },
        { now: "Funds Details", after: "Transaction History", look: "menu" },
        { now: "Betting Station Redemption Records", after: "Station Transfer History", look: "menu" },
        { now: "Cash Balance Report", after: "Balance Ledger", look: "menu", note: "運營看到的舊字：Cash Level Report" },
        { now: "Recharge Record", after: "Deposit Record", look: "menu", note: "充值頁裡的頁籤要用複數 Deposit Records，跟選單是兩個字" },
        { now: "Verification Identity", after: "KYC", look: "menu" },
      ],
    },
    {
      no: "2.3",
      title: "麵包屑",
      lead: "現在只有電腦版有「Location > 頁名」，手機版只有頁名。改版後電腦版從 Home 開頭，有寫頁籤的跟著目前的頁籤換；手機版維持只有頁名。\n運營沒有列到的頁也一起改成 Home（投注站投注記錄、密碼管理、下級代理頁），佣金提現除外。\n**不只換字**：要多出一層結構。",
      words: [
        { now: "Location > Agent Management", after: "Home > Main Agent Management", look: "crumb", note: "選單依角色叫 Main Agent Management 或 Agent Management，頁名現在一律是 Agent Management" },
        { now: "Location > Username", after: "Home > Main Agent Management > No. of Players", look: "crumb", note: "代理的會員頁，現在的頁名就是 Username。同一層還有下級代理頁，運營沒寫它的麵包屑" },
        { now: "Location > Player Management", after: "Home > Player Management", look: "crumb" },
        { now: "Location > Invitation Code Generator", after: "Home > Invitation Codes", look: "crumb" },
        { now: "Location > Station Report", after: "Home > Station Report", look: "crumb" },
        { now: "Location > Agent Report", after: "Home > Agent Performance Report", look: "crumb", note: "有頁籤，但運營沒把頁籤寫進麵包屑，照原文" },
        { now: "Location > Player Report", after: "Home > Player Report", look: "crumb", note: "同樣有頁籤但沒寫進麵包屑，照原文" },
        { now: "Location > Funds Details", after: "Home > Transaction History", look: "crumb" },
        { now: "Location > Betting Station Redemption Records", after: "Home > Station Transfer History", look: "crumb" },
        { now: "Location > Cash Balance Report", after: "Home > Balance Ledger", look: "crumb" },
        { now: "Location > Recharge Record", after: "Home > Deposit Record", look: "crumb", note: "停在記錄頁籤時" },
        { now: "Location > Recharge", after: "Home > Deposit Record > Deposit", look: "crumb", note: "停在充值頁籤時" },
        { now: "Location > Withdrawal Record", after: "Home > Withdrawal Record", look: "crumb", note: "停在記錄頁籤時" },
        { now: "Location > Withdraw", after: "Home > Withdrawal Record > Withdraw", look: "crumb", note: "停在提現頁籤時" },
        { now: "Location > Verification Identity", after: "Home > KYC", look: "crumb" },
        { now: "Location > Sub-Account Management", after: "Home > Sub-Account Management > Team Accounts\nHome > Sub-Account Management > Role Permissions", look: "crumb", note: "兩個頁籤各一條" },
        { now: "Location > Commission Report", after: "Home > Commission Report > [tab name]", look: "crumb", note: "四個頁籤各一條，[tab name] 換成頁籤的名稱" },
        { now: "Location > Bet Record", after: "Home > Bet Record > Sports\nHome > Bet Record > 3rd Party Games", look: "crumb", note: "兩個頁籤各一條" },
      ],
    },
  ],
}

/** 要改的字：登入頁 */
// prettier-ignore
export const PORTAL_WORDS_LOGIN: PortalWordPage = {
  no: "3",
  title: "登入頁",
  change: "R3 · Login",
  summary: "這一欄要填的是驗證器 App 上的六位數驗證碼，不是圖形驗證碼，所以改掉 CAPTCHA 這個字。",
  crumbNow: "",
  crumb: "",
  blocks: [
    {
      no: "3.1",
      title: "Google 驗證碼欄位",
      lead: "只改這一欄的字，填什麼、怎麼驗證都不變。",
      words: [
        { now: "", after: "Authenticator Code", note: "**不只換字**：登入頁現在每一欄都只有提示文字、沒有標籤，這一欄要多出一行標籤" },
        { now: "Google CAPTCHA", after: "Enter 6-digit code", look: "hint", note: "跟子帳號頁的「Google CAPTCHA」要分開成兩個字" },
      ],
    },
  ],
}

/** 要改的字：直屬代理管理 */
// prettier-ignore
export const PORTAL_WORDS_AGENT: PortalWordPage = {
  no: "4",
  title: "直屬代理管理",
  change: "R8 · Main Agent Management",
  summary: "代理列表、充值與改狀態的彈窗，以及從列表點進去看的代理會員頁。",
  crumbNow: "Agent Management",
  crumb: "Home > Main Agent Management",
  blocks: [
    {
      no: "4.1",
      title: "代理列表",
      words: [
        { now: "Account/Name/Email", after: "Enter username, name, email or phone", look: "hint", note: "兩個搜尋欄合成一個是功能調整，這裡只定提示文字" },
        { now: "Number of Players", after: "No. of Players" },
        { now: "Number of Downline Agents", after: "Sub-Agents" },
        { now: "nation", after: "Country", note: "新增代理的表單也會一起變" },
        { now: "Add Time", after: "Date Created" },
        { now: "Since Last Login", after: "Last Active", note: "運營看到的舊字：Last Login。「393days ago」少一個空格的問題，線上已經修好" },
        { now: "Not logged", after: "–", look: "value", note: "從來沒登入過的代理。代理的會員頁、會員列表也會一起變。運營看到的舊字：Not logged in" },
        { now: "Note", after: "Remarks" },
        { now: "Action", after: "Manage" },
        { now: "Recharge", after: "Deposit", look: "button", note: "電腦版列表上這顆鈕已經是 Deposit，剩手機明細裡還是 Recharge" },
      ],
    },
    {
      no: "4.2",
      title: "代理的充值彈窗",
      words: [
        { now: "Recharge", after: "Deposit", look: "title" },
        { now: "Agent Account", after: "Agent", note: "跟會員充值彈窗的「Agent Account」要分開成兩個字" },
        { now: "Recharge Amount", after: "Deposit Amount" },
        { now: "Confirm if you are deposite to Affiliate agent001?", after: "You are about to deposit ₱1,000.00 to affiliate agent001. Please confirm to proceed.", look: "line", note: "按下確定後的第二個彈窗。**這一句是我們推的**：運營只在會員的彈窗寫了新句子，代理的先照同一句。**不只換字**：現在是「一句話 + 帳號 + 問號」拼起來的，要改成整句帶金額與帳號" },
      ],
    },
    {
      no: "4.3",
      title: "代理的會員頁",
      lead: "在代理列表點 No. of Players 進來的這一頁。",
      crumbNow: "Username",
      crumb: "Home > Main Agent Management > No. of Players",
      words: [
        { now: "Online（欄名）", after: "Active Status", note: "欄名和它的值現在是同一個字，要先拆開，不然欄名一改，值也跟著變成 Active Status" },
        { now: "Online", after: "Activated", look: "value" },
        { now: "Offline", after: "Deactivated", look: "value" },
        { now: "Add Time", after: "Date Created" },
        { now: "Since Last Login", after: "Last Active", note: "運營看到的舊字：Last Login" },
      ],
    },
    {
      no: "4.4",
      title: "代理的帳號狀態變更彈窗",
      lead: "在代理列表按 Status 開的彈窗，三個選項選一個。運營要求每個選項底下多一行說明，說明的字取自參考圖。",
      words: [
        { now: "Change Status", after: "Change Account Status", look: "title" },
        { now: "Normal", after: "Normal\nAccount is active and fully operational.", look: "value", note: "**不只換字**：多一行說明" },
        { now: "Frozen", after: "Freeze\nTemporarily suspend account activity.", look: "value", note: "**不只換字**：多一行說明。代理列表與會員列表的狀態也會一起變" },
        { now: "Disabled", after: "Deactivated\nPermanently disable account access.", look: "value", note: "**不只換字**：多一行說明。代理列表、會員列表、子帳號的狀態也會一起變" },
      ],
    },
  ],
}

/** 要改的字：直屬會員管理 */
// prettier-ignore
export const PORTAL_WORDS_PLAYER: PortalWordPage = {
  no: "5",
  title: "直屬會員管理",
  change: "R9、R8 · Player Management",
  summary: "會員列表與會員的充值彈窗。運營在直屬代理管理（R8）與直屬會員管理（R9）各寫了一次會員的充值彈窗，程式裡是同一個，合併寫在這裡。",
  crumbNow: "Player Management",
  crumb: "Home > Player Management",
  blocks: [
    {
      no: "5.1",
      title: "會員列表",
      words: [
        { now: "Please enter account/name", after: "Enter username, name, email or phone", look: "hint", note: "搜尋欄合併是功能調整，這裡只定提示文字" },
        { now: "Online（欄名）", after: "Active Status", note: "欄名和它的值現在是同一個字，要先拆開，不然欄名一改，值也跟著變成 Active Status。值要不要換，運營在這一頁沒寫" },
        { now: "Current Balance", after: "Balance", note: "個人中心與代理的會員頁也會一起變" },
        { now: "Invitation Code", after: "Invite Code", note: "邀請碼管理的欄名也會一起變" },
        { now: "Registration Time", after: "Date Registered", note: "運營看到的舊字：Add Time" },
        { now: "Since Last Login", after: "Last Active", note: "運營看到的舊字：Last Login" },
        { now: "Count of Deposit/Withdrawal", after: "Deposits / Withdrawals" },
        { now: "Total Deposit Amount", after: "Deposit Amount" },
        { now: "Total Withdrawal", after: "Withdrawals" },
        { now: "Last Login IP", after: "Last IP", note: "手機明細是另一筆「Last login IP」，兩處都要改" },
        { now: "Register IP", after: "IP Address" },
        { now: "verified", after: "Verified", look: "value" },
        { now: "Not vertified", after: "Not Verified", look: "value", note: "充值、提現、實名驗證三頁一起變" },
        { now: "Action", after: "Manage" },
      ],
      phoneWords: [{ now: "Last login IP", after: "Last IP", fileNo: "15.3" }],
    },
    {
      no: "5.2",
      title: "會員的充值彈窗",
      lead: "運營要求標題是 Deposit，線上已經是了，不用改。",
      words: [
        { now: "Agent Account", after: "Account", note: "跟代理充值彈窗的「Agent Account」要分開成兩個字" },
        { now: "Recharge Amount", after: "Deposit Amount" },
        { now: "Please enter the deposit amount", after: "Enter amount", look: "hint", note: "代理的充值彈窗用同一筆提示文字，會一起變" },
        { now: "Credit Balance: 0", after: "Current Balance: PHP 0.00", look: "line", note: "位置已經在輸入框下方，不用搬；數字現在是藍色，改成灰色。**不只換字**：多了幣別與兩位小數" },
        { now: "Login password", after: "Account Password" },
        { now: "Upline", after: "Username", note: "**這次不做**：R8 寫的，但會員的充值彈窗裡沒有 Upline 這一欄" },
      ],
    },
    {
      no: "5.3",
      title: "會員充值的確認彈窗",
      words: [
        { now: "Hint", after: "Confirmation", look: "title", note: "實名驗證與密碼管理的彈窗現在用同一個字，要分開，不跟著變。運營看到的舊字：Tips" },
        { now: "Confirm if you are deposite to membership 【player001】？", after: "You are about to deposit ₱1,000.00 to affiliate player001. Please confirm to proceed.", look: "line", note: "**不只換字**：現在是「一句話 + 帳號 + 問號」拼起來的，要改成整句帶金額與帳號" },
        { now: "", after: "You are about to withdraw ₱1,000.00 …", look: "line", note: "**這次不做**：提款用的句子，現在的程式裡沒有會員的提款彈窗，等有這個彈窗再加" },
      ],
    },
  ],
}

/** 要改的字：邀請碼管理 */
// prettier-ignore
export const PORTAL_WORDS_INVITE: PortalWordPage = {
  no: "6",
  title: "邀請碼管理",
  change: "R10 · Invitation Codes",
  summary: "頁名與選單從 Invitation Code Generator 改成 Invitation Codes[[2.2#Invitation Code Generator|選單改名]]。",
  crumbNow: "Invitation Code Generator",
  crumb: "Home > Invitation Codes",
  blocks: [
    {
      no: "6.1",
      title: "列表與新增彈窗",
      words: [
        { now: "Add Code", after: "Add QR Code", look: "title", note: "新增彈窗的標題" },
        { now: "Number Registered", after: "Users Registered" },
        { now: "Action", after: "Manage" },
        { now: "Copy invite link", after: "Copy Link", look: "button" },
        { now: "Qr code", after: "QR Code", look: "button" },
      ],
    },
  ],
}

/** 要改的字：子帳號管理 */
// prettier-ignore
export const PORTAL_WORDS_SUB: PortalWordPage = {
  no: "12",
  title: "子帳號管理",
  change: "R20 · Sub-Account Management",
  summary: "兩個頁籤：子帳號管理、子帳號角色權限管理。運營的麵包屑分別叫它們 Team Accounts、Role Permissions，頁籤的字不改。",
  crumbNow: "Sub-Account Management",
  crumb: "Home > Sub-Account Management > Team Accounts",
  blocks: [
    {
      no: "12.1",
      title: "子帳號管理（Team Accounts）",
      words: [
        { now: "Role account", after: "Role" },
        { now: "Add Time", after: "Date Created" },
        { now: "Google CAPTCHA", after: "2FA QR Code", look: "button", note: "跟登入頁的「Google CAPTCHA」要分開成兩個字" },
      ],
    },
    {
      no: "12.2",
      title: "子帳號角色權限管理（Role Permissions）",
      lead: "設定權限時勾選的那棵選單樹，名稱是後端給的。前端改了選單名，這裡不會跟著變，要後端一起改。",
      crumb: "Home > Sub-Account Management > Role Permissions",
      words: [
        { now: "Role name", after: "Role", note: "列表的欄名。篩選的名稱與提示文字也是這個字，會一起變" },
        { now: "Add Time", after: "Date Created" },
      ],
    },
  ],
}
