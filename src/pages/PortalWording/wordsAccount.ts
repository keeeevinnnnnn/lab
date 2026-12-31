import type { PortalWordCase, PortalWordPage } from "./types"

/** 操作欄還有哪裡會一起變，除了代理列表，每一頁都一樣 */
export const PORTAL_ACTION_ALSO = "大部分頁的操作欄[[4.1#Action]]"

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
      lead: "七個選單改名。頁名跟選單用同一個字，一起改。",
      words: [
        { now: "Invitation Code Generator", after: "Invitation Codes", look: "menu", also: "頁名" },
        { now: "Agent Report", after: "Agent Performance Report", look: "menu", also: "頁名" },
        { now: "Funds Details", after: "Transaction History", look: "menu", also: "頁名、匯出檔的檔名" },
        { now: "Betting Station Redemption Records", after: "Station Transfer History", look: "menu", also: "頁名" },
        { now: "Cash Balance Report", after: "Balance Ledger", look: "menu", also: "頁名、匯出檔的檔名" },
        { now: "Recharge Record", after: "Deposit Record", look: "menu", also: "頁名、匯出檔的檔名" },
        { now: "Verification Identity", after: "KYC", look: "menu", also: "頁名" },
      ],
    },
    {
      no: "2.3",
      title: "麵包屑",
      lead: "電腦版現在是「Location > 頁名」，改版後從 Home 開頭，有寫頁籤的跟著目前的頁籤換。\n手機版照舊只有頁名，沒有前面幾層：充值與提現跟著頁籤換成 Deposit、Withdraw，代理的會員頁是 No. of Players，下級代理頁是 Sub-Agents，其他頁是選單上的名字。\n這兩頁都從代理列表點進去：點 No. of Players 到代理的會員頁，點 Sub-Agents 到下級代理頁。\n最後三條運營沒有列到，照同一個規則寫[[19.3#40|第 40 條]]。佣金提現不改。\n**不只換字**：要多出一層結構。",
      words: [
        { now: "Location > Agent Management", after: "Home > Main Agent Management", look: "crumb" },
        { now: "Location > Username", after: "Home > Main Agent Management > No. of Players", look: "crumb" },
        { now: "Location > Player Management", after: "Home > Player Management", look: "crumb" },
        { now: "Location > Invitation Code Generator", after: "Home > Invitation Codes", look: "crumb" },
        { now: "Location > Station Report", after: "Home > Station Report", look: "crumb" },
        { now: "Location > Agent Report", after: "Home > Agent Performance Report", look: "crumb" },
        { now: "Location > Player Report", after: "Home > Player Report", look: "crumb" },
        { now: "Location > Funds Details", after: "Home > Transaction History", look: "crumb" },
        { now: "Location > Betting Station Redemption Records", after: "Home > Station Transfer History", look: "crumb" },
        { now: "Location > Cash Balance Report", after: "Home > Balance Ledger", look: "crumb" },
        { now: "Location > Recharge Record", after: "Home > Deposit Record", look: "crumb" },
        { now: "Location > Recharge", after: "Home > Deposit Record > Deposit", look: "crumb" },
        { now: "Location > Withdrawal Record", after: "Home > Withdrawal Record", look: "crumb" },
        { now: "Location > Withdraw", after: "Home > Withdrawal Record > Withdraw", look: "crumb" },
        { now: "Location > Verification Identity", after: "Home > KYC", look: "crumb" },
        { now: "Location > Sub-Account Management", after: "Home > Sub-Account Management > Team Accounts\nHome > Sub-Account Management > Role Permissions", look: "crumb" },
        { now: "Location > Commission Report", after: "Home > Commission Report > [tab name]", look: "crumb" },
        { now: "Location > Bet Record", after: "Home > Bet Record > Sports\nHome > Bet Record > 3rd Party Games", look: "crumb" },
        { now: "Location > Agent", after: "Home > Main Agent Management > Sub-Agents", look: "crumb" },
        { now: "Location > Password Management", after: "Home > Password Management", look: "crumb", also: "密碼太弱、登入後要求先改密碼的那一頁" },
        { now: "Location > Betting Station Bet Record", after: "Home > Betting Station Bet Record", look: "crumb" },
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
      lead: "只改這一欄，怎麼驗證都不變。只有它上面多一行標籤，帳號與密碼維持沒有標籤。這一欄只在 Account Login 頁籤，是選填的，沒有開通驗證器的人也看得到。",
      words: [
        { now: "", after: "Authenticator Code", more: "登入頁現在每一欄都只有提示文字，這一欄要多出一行標籤" },
        { now: "Google CAPTCHA", after: "Enter 6-digit code", look: "hint" },
      ],
    },
  ],
}

/** 代理列表與代理的會員頁，帳號狀態那一欄會出現的字 */
// prettier-ignore
const STATE_CASES: PortalWordCase[] = [
  { when: "正常", now: "Normal", after: "Normal" },
  { when: "凍結", now: "Frozen", after: "Freeze" },
  { when: "停用", now: "Disabled", after: "Deactivated" },
  { when: "整線停用", now: "DisabledAll", after: "DisabledAll" },
  { when: "其他狀態", now: "Unknown", after: "Unknown" },
]

/** 代理的會員頁的帳號狀態，審核中與註銷沒有自己的字 */
// prettier-ignore
const MEMBER_STATE_CASES: PortalWordCase[] = [
  ...STATE_CASES.slice(0, 4),
  { when: "其他狀態，含審核中與註銷", now: "Unknown", after: "Unknown" },
]

/** 會員列表的帳號狀態，多了審核中與註銷 */
// prettier-ignore
const PLAYER_STATE_CASES: PortalWordCase[] = [
  { when: "審核中", now: "Under Review", after: "Under Review" },
  ...STATE_CASES.slice(0, 4),
  { when: "註銷", now: "Removed", after: "Removed" },
  ...STATE_CASES.slice(4),
]

/** 距上次登入那一欄會出現的字 */
// prettier-ignore
const LOGIN_CASES: PortalWordCase[] = [
  { when: "從來沒有登入過", now: "Not logged", after: "–" },
  { when: "最後登入到現在不滿 24 小時", now: "Today", after: "Today" },
  { when: "滿 24 小時，不滿 48 小時", now: "1 day ago", after: "1 day ago" },
  { when: "滿 48 小時以上，沒有上限", now: "{天數} days ago，例 393 days ago", after: "{天數} days ago，例 393 days ago" },
]

/** 要改的字：直屬代理管理 */
// prettier-ignore
export const PORTAL_WORDS_AGENT: PortalWordPage = {
  no: "4",
  title: "直屬代理管理",
  change: "R8 · Main Agent Management",
  summary: "",
  crumbNow: "Agent Management",
  crumb: "Home > Main Agent Management",
  blocks: [
    {
      no: "4.1",
      title: "代理列表",
      crumbCases: [
        { when: "投注站登入", now: "Location > Agent Management", after: "Home > Main Agent Management" },
        { when: "大代理登入", now: "Location > Agent Management", after: "Home > Agent Management" },
      ],
      decided: [
        "大代理登入時，麵包屑寫 Home > Agent Management，跟大代理看到的選單一樣[[19.3#41|第 41 條]]",
        "連底下整條線一起停用的 DisabledAll，運營沒有列到，維持原樣[[19.2#34|第 34 條]]",
      ],
      words: [
        { now: "Account/Name/Email", after: "Enter username, name, email or phone", look: "hint", hold: "要等搜尋欄合併成一個，而且搜得到電話" },
        { now: "Number of Players", after: "No. of Players", also: "下級代理頁" },
        { now: "Number of Downline Agents", after: "Sub-Agents", also: "下級代理頁" },
        { now: "Status", after: "Status", cases: STATE_CASES, also: "上面 Status 篩選的選項、下級代理頁、代理的會員頁、會員列表、改狀態的彈窗[[4.4#Normal#Frozen#Disabled|三個選項]]。停用的字，新增與編輯子帳號的表單也用同一筆" },
        { now: "nation", after: "Country", also: "新增代理的表單、下級代理頁" },
        { now: "Add Time", after: "Date Created", also: "下級代理頁、代理的會員頁、子帳號管理的兩個頁籤" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES, also: "下級代理頁、代理的會員頁、會員列表" },
        { now: "Note", after: "Remarks", also: "投注站兌換記錄、近期注單與投注站近期注單的手機版明細、個人中心、出款彈窗，各頁都要換過去" },
        { now: "Action", after: "Manage", also: "大部分頁的操作欄。近期注單與兩張佣金方案是另一筆，也要改[[15.11#Action]]；實名驗證頁是整個拿掉[[11.6#Action]]" },
        { now: "Recharge", after: "Deposit", look: "button", also: "代理充值彈窗的標題、充值頁的頁籤與頁名" },
        { now: "Change password", after: "", look: "button", hold: "要等「忘記密碼」的需求上線，到時這顆鈕會拿掉，手機版明細的 Edit Password 也是" },
      ],
    },
    {
      no: "4.2",
      title: "代理的充值彈窗",
      lead: "在代理列表按 Deposit 開的彈窗，按下確定再跳第二個。",
      decided: [
        "第二個彈窗的那一句，照運營在會員彈窗寫的新句子。上面那一行金額留著，所以金額會出現兩次[[19.3#39|第 39 條]]",
        "Credit Balance 是登入的人自己的可用額度，維持原字。只有會員的充值彈窗改叫 Current Balance[[19.1#8|第 8 條]]",
      ],
      words: [
        { now: "Recharge", after: "Deposit", look: "title", also: "手機版明細的按鈕[[4.1#Recharge]]、充值頁的頁籤與頁名" },
        { now: "Agent Account", after: "Agent" },
        { now: "Recharge Amount", after: "Deposit Amount", also: "會員的充值彈窗、充值表單、代理報表" },
        { now: "Please enter the deposit amount", after: "Enter amount", look: "hint", also: "會員的充值彈窗[[5.2#Please enter the deposit amount]]" },
        { now: "Confirm if you are deposite to Affiliate agent001?", after: "You are about to deposit ₱1,000.00 to affiliate agent001. Please confirm to proceed.", look: "line", more: "現在是一句話加帳號加問號拼起來的，要改成整句帶金額與帳號，₱ 照系統的幣別代入。現在會自動把每個字變大寫，要拿掉，不然帳號也會變成大寫開頭" },
      ],
    },
    {
      no: "4.3",
      title: "代理的會員頁",
      lead: "在代理列表點 No. of Players 進來的這一頁。",
      crumbNow: "Username",
      crumb: "Home > Main Agent Management > No. of Players",
      crumbCases: [
        { when: "投注站登入", now: "Location > Username", after: "Home > Main Agent Management > No. of Players" },
        { when: "大代理登入", now: "Location > Username", after: "Home > Agent Management > No. of Players" },
      ],
      decided: [
        "大代理登入時，麵包屑的第二層寫 Agent Management，跟代理列表一樣[[19.3#41|第 41 條]]",
        "Active Status 這一欄的值改叫 Activated、Deactivated，說的是會員現在在不在線上，不是帳號有沒有停用[[19.1#1|第 1 條]]",
      ],
      words: [
        {
          now: "Online（欄名）", after: "Active Status",
          cases: [
            { when: "會員現在在線上", now: "Online", after: "Activated" },
            { when: "會員現在不在線上", now: "Offline", after: "Deactivated" },
          ],
          also: "會員列表[[5.1#Online（欄名）]]",
        },
        { now: "Current Balance", after: "Balance", also: "會員列表[[5.1#Current Balance]]、個人中心" },
        { now: "Status", after: "Status", cases: MEMBER_STATE_CASES, also: "代理列表[[4.1#Status]]、下級代理頁、會員列表、改狀態的彈窗[[4.4#Normal#Frozen#Disabled|三個選項]]。停用的字，新增與編輯子帳號的表單也用同一筆" },
        { now: "Add Time", after: "Date Created", also: "代理列表、下級代理頁、子帳號管理的兩個頁籤" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES, also: "代理列表、下級代理頁、會員列表" },
      ],
    },
    {
      no: "4.4",
      title: "代理的帳號狀態變更彈窗",
      lead: "在代理列表按 Status 開的彈窗。每個選項底下多一行說明，說明的字取自參考圖。三個選項現在排成一橫列，要改成一行一個。",
      decided: [
        "一行一個是照參考圖排的，運營的文字沒有寫到排法。參考圖上的四個頁籤、Enable Agent、Status Summary 不在這份[[19.3#46|第 46 條]]",
      ],
      words: [
        { now: "Change Status", after: "Change Account Status", look: "title" },
        { now: "Normal", after: "Normal", below: "Account is active and fully operational.", look: "value" },
        { now: "Frozen", after: "Freeze", below: "Temporarily suspend account activity.", look: "value", also: "代理列表[[4.1#Status]]、下級代理頁、代理的會員頁、會員列表的狀態" },
        { now: "Disabled", after: "Deactivated", below: "Permanently disable account access.", look: "value", also: "代理列表[[4.1#Status]]、下級代理頁、代理的會員頁、會員列表、新增與編輯子帳號的表單" },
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
  summary: "會員的充值彈窗，運營在 R8 與 R9 各寫了一次，程式裡是同一個，合併寫在這裡。",
  crumbNow: "Player Management",
  crumb: "Home > Player Management",
  blocks: [
    {
      no: "5.1",
      title: "會員列表",
      lead: "投注站登入時，電腦版沒有最右邊的 Manage 這一欄（現在叫 Action）；手機版明細的 Deposit 鈕，每一種登入都有。",
      decided: [
        "Active Status 這一欄的值，運營只寫了代理的會員頁。這一頁用的是同一筆字，一起換成 Activated、Deactivated[[19.1#1|第 1 條]]",
        "兩欄都有 Withdrawals，不另外取名：Deposits / Withdrawals 是充值與提現的次數，後面的 Withdrawals 是提現的總金額[[19.1#2|第 2 條]]",
      ],
      words: [
        { now: "Please enter account/name", after: "Enter username, name, email or phone", look: "hint", hold: "要等搜尋欄合併成一個，而且搜得到電話" },
        {
          now: "Online（欄名）", after: "Active Status",
          cases: [
            { when: "會員現在在線上", now: "Online", after: "Activated" },
            { when: "會員現在不在線上", now: "Offline", after: "Deactivated" },
          ],
          also: "代理的會員頁[[4.3#Online（欄名）]]",
        },
        { now: "Current Balance", after: "Balance", also: "代理的會員頁[[4.3#Current Balance]]、個人中心" },
        { now: "Status", after: "Status", cases: PLAYER_STATE_CASES, also: "上面 Status 篩選的選項、代理列表[[4.1#Status]]、下級代理頁、代理的會員頁、改狀態的彈窗" },
        { now: "Invitation Code", after: "Invite Code", also: "邀請碼管理的欄名與新增彈窗[[6.1#Invitation Code]]" },
        { now: "Registration Time", after: "Date Registered", also: "上面 Time 篩選的選項" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES, also: "代理列表[[4.1#Since Last Login]]、下級代理頁、代理的會員頁" },
        { now: "Count of Deposit/Withdrawal", after: "Deposits / Withdrawals" },
        { now: "Total Deposit Amount", after: "Deposit Amount" },
        { now: "Total Withdrawal", after: "Withdrawals" },
        { now: "Last Login IP", after: "Last IP", phone: [{ now: "Last login IP" }] },
        { now: "Register IP", after: "IP Address" },
        {
          now: "KYC Status", after: "KYC Status",
          cases: [
            { when: "沒有驗證，或驗證被拒絕", now: "Not vertified", after: "Not Verified" },
            { when: "驗證通過", now: "verified", after: "Verified" },
            { when: "其他四種", now: "Review pending、Verification failed、Additional Info、Under Review", after: "Review pending、Verification failed、Additional Info、Under Review" },
          ],
          also: "充值、提現、實名驗證三頁的 Not vertified",
        },
        { now: "Action", after: "Manage", also: PORTAL_ACTION_ALSO },
      ],
    },
    {
      no: "5.2",
      title: "會員的充值彈窗",
      lead: "運營要求標題是 Deposit，線上已經是了，不用改。",
      decided: ["Credit Balance 在這裡改叫 Current Balance，是正在操作的代理自己還能用的額度，不是這位會員的餘額[[19.1#8|第 8 條]]"],
      words: [
        { now: "Agent Account", after: "Account" },
        { now: "Recharge Amount", after: "Deposit Amount", also: "代理的充值彈窗[[4.2#Recharge Amount]]、充值表單、代理報表" },
        { now: "Please enter the deposit amount", after: "Enter amount", look: "hint", also: "代理的充值彈窗[[4.2#Please enter the deposit amount]]" },
        { now: "Credit Balance: 0", after: "Current Balance: PHP 0.00", look: "line", more: "多了幣別與兩位小數，PHP 照系統的幣別代入。數字從藍色改成灰色，位置不動" },
        { now: "Login password", after: "Account Password" },
        { now: "Upline", after: "Username", hold: "運營寫在 R8，但會員的充值彈窗沒有 Upline 這一欄[[19.2#22|第 22 條]]" },
      ],
    },
    {
      no: "5.3",
      title: "會員充值的確認彈窗",
      decided: ["句子下面那一行金額留著，所以金額會出現兩次[[19.3#39|第 39 條]]"],
      words: [
        { now: "Hint", after: "Confirmation", look: "title" },
        { now: "Confirm if you are deposite to membership 【player001】？", after: "You are about to deposit ₱1,000.00 to affiliate player001. Please confirm to proceed.", look: "line", more: "現在是一句話加帳號加問號拼起來的，要改成整句帶金額與帳號，₱ 照系統的幣別代入" },
        { now: "", after: "You are about to withdraw ₱1,000.00 …", look: "line", hold: "提款用的句子。程式裡沒有會員的提款彈窗，等有這個彈窗再加[[19.2#24|第 24 條]]" },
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
  summary: "",
  crumbNow: "Invitation Code Generator",
  crumb: "Home > Invitation Codes",
  blocks: [
    {
      no: "6.1",
      title: "列表與新增彈窗",
      words: [
        { now: "Invitation Code", after: "Invite Code", also: "會員列表[[5.1#Invitation Code]]" },
        { now: "Number Registered", after: "Users Registered" },
        { now: "Action", after: "Manage", also: PORTAL_ACTION_ALSO },
        { now: "Copy invite link", after: "Copy Link", look: "button" },
        { now: "Qr code", after: "QR Code", look: "button", also: "按下去開的彈窗標題" },
        { now: "Add Code", after: "Add QR Code", look: "title" },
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
  summary: "運營的麵包屑把兩個頁籤叫 Team Accounts、Role Permissions，頁籤本身的字不改[[19.2#20|第 20 條]]。",
  crumbNow: "Sub-Account Management",
  crumb: "Home > Sub-Account Management > Team Accounts",
  blocks: [
    {
      no: "12.1",
      title: "子帳號管理（Team Accounts）",
      decided: ["停用的子帳號，列表現在寫 Block Up，跟其他頁一起改成 Deactivated[[19.3#42|第 42 條]]"],
      words: [
        { now: "Role account", after: "Role", also: "新增、編輯、查看子帳號的彈窗" },
        {
          now: "Status", after: "Status", also: "上面 Status 篩選的選項",
          cases: [
            { when: "正常", now: "Normal", after: "Normal" },
            { when: "停用", now: "Block Up", after: "Deactivated" },
            { when: "其他狀態", now: "Unknown", after: "Unknown" },
          ],
        },
        { now: "Add Time", after: "Date Created", also: "代理列表[[4.1#Add Time]]、下級代理頁、代理的會員頁" },
        { now: "Google CAPTCHA", after: "2FA QR Code", look: "button" },
      ],
    },
    {
      no: "12.2",
      title: "子帳號角色權限管理（Role Permissions）",
      lead: "設定權限時勾選的那棵選單樹，名稱是後端給的。前端改了選單名，這裡不會跟著變，要後端一起改。",
      crumb: "Home > Sub-Account Management > Role Permissions",
      words: [
        { now: "Role name", after: "Role", also: "篩選的名稱與提示文字，新增、編輯、查看角色的彈窗" },
        { now: "Add Time", after: "Date Created", also: "代理列表[[4.1#Add Time]]、下級代理頁、代理的會員頁" },
      ],
    },
  ],
}
