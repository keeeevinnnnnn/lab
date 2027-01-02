import type {
  PortalWait,
  PortalWord,
  PortalWordCase,
  PortalWordPage,
} from "./types"

/** 要等後端先改的，標籤上的字 */
const BACKEND_LABEL = "等後端"
/** 忘記密碼上線之後才能拿掉的兩顆鈕，要等什麼 */
const PASSWORD_WAIT: PortalWait = {
  label: "等忘記密碼上線",
  text: "「忘記密碼」上線前先留著，不然下級代理忘了密碼沒人能改",
}

/** 代理列表與會員列表的搜尋欄，留下來的輸入框換提示文字，now 是現在的提示文字 */
const toSearchHint = (now: string): PortalWord => ({
  now,
  after: "Enter username, name, email or phone",
  look: "hint",
  wait: { label: BACKEND_LABEL, text: "等搜尋查得到電話號碼，再換這句" },
})
/** 代理列表與會員列表的搜尋欄怎麼改，只放進複製給 AI 的文字 */
const SEARCH_LEAD =
  "**搜尋欄現在有兩格，要合成一格：輸入框留著，下拉選單拿掉。**\n接口說明寫的是帳號、名稱、信箱都能查，只缺電話。"
/** 同上，輸入框的名稱 */
const SEARCH_NAME: PortalWord = { now: "Manual Input", after: "Account" }
/** 同上，拿掉的下拉選單 */
const SEARCH_GONE: PortalWord = {
  now: "Select Account",
  after: "",
  look: "hint",
  more: "整格下拉選單拿掉，前面的名稱 Username 也一起拿掉",
}

/** 要改的字：選單與麵包屑 */
// prettier-ignore
export const PORTAL_WORDS_SHELL: PortalWordPage = {
  no: "2",
  title: "選單與麵包屑",
  change: "每一頁都適用",
  summary: "從這裡到第 14 章，沒有標記的字不用改。圖上是電腦版，照後台重畫，數字是假的；手機版沒有麵包屑，其他字跟匯出檔一樣照改字清單換。跟運營文件或參考圖不一樣時，照這份。",
  crumbNow: "",
  crumb: "",
  blocks: [
    {
      no: "2.1",
      title: "選單改名",
      lead: "頁名跟選單用同一個字，一起改。",
      unseen: ["匯出檔的檔名也會變：Transaction History、Balance Ledger、Deposit Record"],
      sames: ["選單上方的 Amount of recharge today 不變"],
      words: [
        { now: "Invitation Code Generator", after: "Invitation Codes", look: "menu" },
        { now: "Agent Report", after: "Agent Performance Report", look: "menu" },
        { now: "Funds Details", after: "Transaction History", look: "menu" },
        { now: "Betting Station Redemption Records", after: "Station Transfer History", look: "menu" },
        { now: "Cash Balance Report", after: "Balance Ledger", look: "menu" },
        { now: "Recharge Record", after: "Deposit Record", look: "menu" },
        { now: "Verification Identity", after: "KYC", look: "menu" },
        { now: "Main", after: "Home", look: "menu" },
      ],
    },
    {
      no: "2.2",
      title: "麵包屑",
      lead: "**不只換字，要多出一層結構。**最後一層跟著頁籤換的有五頁：充值、提現、子帳號管理、佣金報表、投注記錄。\n手機版只有頁名，沒有前面的 Home：表單頁籤是 Deposit、Withdraw，代理的會員頁是 No. of Players，下級代理頁是 Sub-Agents，其他頁是選單上的名字。",
      mores: ["最後一層跟著目前的頁籤換"],
      unseen: ["大代理登入時，Main Agent Management 那一層是 Agent Management"],
      sames: ["佣金提現頁整頁不動，麵包屑的第一層也維持 Location"],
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
        { now: "Location > Password Management", after: "Home > Password Management", look: "crumb" },
        { now: "Location > Betting Station Bet Record", after: "Home > Betting Station Bet Record", look: "crumb" },
      ],
    },
  ],
}

/** 要改的字：登入頁 */
// prettier-ignore
export const PORTAL_WORDS_LOGIN: PortalWordPage = {
  no: "3",
  title: "登入頁與個人中心",
  change: "R3 · Login、Account Center",
  summary: "",
  crumbNow: "",
  crumb: "",
  blocks: [
    {
      no: "3.1",
      title: "Google 驗證碼欄位",
      lead: "填的是驗證器 App 上的六位數，不是圖形驗證碼。只有這一欄多一行標籤，帳號與密碼不加。\n這一欄只在 Account Login 頁籤，選填，沒開通驗證器的人也看得到。",
      note: "Account Login 頁籤",
      words: [
        { now: "", after: "Authenticator Code", more: "這一欄多出一行標籤，放在輸入框上面" },
        { now: "Google CAPTCHA", after: "Enter 6-digit code", look: "hint" },
      ],
    },
    {
      no: "3.2",
      title: "個人中心",
      lead: "登入後第一個看到的頁，選單的第一項 Home 也是到這裡。",
      words: [
        { now: "Current Balance", after: "Balance" },
        { now: "Note", after: "Remarks" },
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
  { when: "滿 48 小時以上，天數不進位，60 小時是 2", now: "{天數} days ago，例 393 days ago", after: "{天數} days ago，例 393 days ago" },
]

/** 在線狀態那一欄，新字容易看成帳號狀態 */
const ACTIVE_NOTE = "**Active Status**：會員現在在不在線上，不是帳號有沒有停用"
/** 在線狀態那一欄：只換欄名，格子裡的值不變 */
// prettier-ignore
const ONLINE: PortalWord = {
  now: "Online（欄名）", after: "Active Status",
  cases: [
    { when: "會員現在在線上", now: "Online", after: "Online" },
    { when: "會員現在不在線上", now: "Offline", after: "Offline" },
  ],
}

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
      lead: SEARCH_LEAD,
      crumbCases: [
        { when: "投注站登入", now: "Location > Agent Management", after: "Home > Main Agent Management" },
        { when: "大代理登入", now: "Location > Agent Management", after: "Home > Agent Management" },
      ],
      unseen: ["大代理登入時，麵包屑是 Home > Agent Management"],
      sames: ["佣金設定彈窗的欄名 Select Valid Bet Commission Plan 不變"],
      words: [
        toSearchHint("Account/Name/Email"),
        { now: "Number of Players", after: "No. of Players" },
        { now: "Number of Downline Agents", after: "Sub-Agents" },
        { now: "Status", after: "Status", cases: STATE_CASES },
        { now: "nation", after: "Country" },
        { now: "Add Time", after: "Date Created" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES },
        { now: "Note", after: "Remarks" },
        { now: "Action", after: "Manage" },
        { now: "Recharge", after: "Deposit", look: "button" },
        { now: "Change password", after: "", look: "button", wait: PASSWORD_WAIT },
        SEARCH_NAME,
        SEARCH_GONE,
        { now: "Edit Password", after: "", look: "button", wait: PASSWORD_WAIT },
      ],
    },
    {
      no: "4.2",
      title: "代理的充值彈窗",
      lead: "在代理列表按 Deposit 開的彈窗，按下確定再跳第二個。",
      name: "在代理列表按 Deposit 開的彈窗",
      words: [
        { now: "Recharge", after: "Deposit", look: "title" },
        { now: "Agent Account", after: "Agent" },
        { now: "Recharge Amount", after: "Deposit Amount" },
        { now: "Please enter the deposit amount", after: "Enter amount", look: "hint" },
        { now: "Confirm if you are deposite to Affiliate agent001?", after: "You are about to deposit ₱1,000.00 to affiliate agent001. Please confirm to proceed.", look: "line", more: "改成整句帶金額與帳號，₱ 照系統的幣別代入。不要自動變大寫，不然帳號也會變", moreLine: "確認那句的 ₱ 跟著系統的幣別。不要自動變大寫，不然帳號也會變" },
      ],
    },
    {
      no: "4.3",
      title: "代理的會員頁",
      lead: "在代理列表點 No. of Players 進來的這一頁。",
      note: "在代理列表點 No. of Players 進來，投注站登入看到的",
      crumbNow: "Username",
      crumb: "Home > Main Agent Management > No. of Players",
      crumbCases: [
        { when: "投注站登入", now: "Location > Username", after: "Home > Main Agent Management > No. of Players" },
        { when: "大代理登入", now: "Location > Username", after: "Home > Agent Management > No. of Players" },
      ],
      unseen: ["大代理登入時，麵包屑是 Home > Agent Management > No. of Players"],
      wordContents: [ACTIVE_NOTE],
      words: [
        ONLINE,
        { now: "Current Balance", after: "Balance" },
        { now: "Status", after: "Status", cases: MEMBER_STATE_CASES },
        { now: "Add Time", after: "Date Created" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES },
      ],
    },
    {
      no: "4.4",
      title: "代理的帳號狀態變更彈窗",
      lead: "在代理列表按 Status 開的彈窗。每個選項底下各多一行說明。",
      name: "在代理列表按 Status 開的彈窗",
      mores: ["三個選項從橫排改成一行一個"],
      words: [
        { now: "Change Status", after: "Change Account Status", look: "title" },
        { now: "Normal", after: "Normal", below: "Account is active and fully operational.", look: "value" },
        { now: "Frozen", after: "Freeze", below: "Temporarily suspend account activity.", look: "value" },
        { now: "Disabled", after: "Deactivated", below: "Permanently disable account access.", look: "value" },
      ],
    },
    {
      no: "4.5",
      title: "代理的下級代理頁",
      lead: "在代理列表點 Sub-Agents 進來的這一頁。",
      note: "在代理列表點 Sub-Agents 進來，投注站登入看到的",
      crumbNow: "Agent",
      crumb: "Home > Main Agent Management > Sub-Agents",
      crumbCases: [
        { when: "投注站登入", now: "Location > Agent", after: "Home > Main Agent Management > Sub-Agents" },
        { when: "大代理登入", now: "Location > Agent", after: "Home > Agent Management > Sub-Agents" },
      ],
      unseen: ["大代理登入時，麵包屑是 Home > Agent Management > Sub-Agents"],
      words: [
        { now: "Number of Players", after: "No. of Players" },
        { now: "Number of Downline Agents", after: "Sub-Agents" },
        { now: "Status", after: "Status", cases: STATE_CASES },
        { now: "nation", after: "Country" },
        { now: "Add Time", after: "Date Created" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES },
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
  summary: "",
  crumbNow: "Player Management",
  crumb: "Home > Player Management",
  blocks: [
    {
      no: "5.1",
      title: "會員列表",
      lead: `${SEARCH_LEAD}\n手機版明細的 Deposit 鈕，每一種登入都有。`,
      unseen: ["投注站登入，電腦版沒有 Manage 欄"],
      contents: ["**Deposits / Withdrawals** 是次數，後面的 **Withdrawals** 是總金額"],
      wordContents: [
        ACTIVE_NOTE,
        "**IP Address**：註冊時的 IP",
        "**KYC Status**：後端回的數字 0 沒有驗證、1 通過、2 等審核、3 失敗、5 補資料、6 等複審、7 被拒絕。被拒絕在這裡顯示 Not Verified，在充值、提現、實名驗證顯示 Pending Review",
      ],
      words: [
        toSearchHint("Please enter account/name"),
        ONLINE,
        { now: "Current Balance", after: "Balance" },
        { now: "Status", after: "Status", cases: PLAYER_STATE_CASES },
        { now: "Invitation Code", after: "Invite Code" },
        { now: "Registration Time", after: "Date Registered" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES },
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
            { when: "等審核", now: "Review pending", after: "Review pending" },
            { when: "驗證失敗，跟被拒絕是兩種", now: "Verification failed", after: "Verification failed" },
            { when: "要補資料", now: "Additional Info", after: "Additional Info" },
            { when: "等複審", now: "Under Review", after: "Under Review" },
          ],
        },
        { now: "Action", after: "Manage" },
        SEARCH_NAME,
        SEARCH_GONE,
      ],
    },
    {
      no: "5.2",
      title: "會員的充值彈窗",
      contents: ["**Available Balance**：代理自己的額度，不是會員的餘額"],
      words: [
        { now: "Agent Account", after: "Account" },
        { now: "Recharge Amount", after: "Deposit Amount" },
        { now: "Please enter the deposit amount", after: "Enter amount", look: "hint" },
        { now: "Credit Balance: 0", after: "Available Balance: PHP 0.00", look: "line", more: "多了幣別與兩位小數，PHP 照系統的幣別代入。數字從藍色改成跟前面的字同一個灰，位置不動", moreLine: "PHP 跟著系統的幣別，數字改成跟前面的字同一個灰" },
        { now: "Login password", after: "Account Password" },
      ],
    },
    {
      no: "5.3",
      title: "會員充值的確認彈窗",
      words: [
        { now: "Hint", after: "Confirmation", look: "title" },
        { now: "Confirm if you are deposite to membership 【player001】？", after: "You are about to deposit ₱1,000.00 to player player001. Please confirm to proceed.", look: "line", more: "改成整句帶金額與帳號，₱ 照系統的幣別代入", moreLine: "確認那句的 ₱ 跟著系統的幣別" },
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
        { now: "Invitation Code", after: "Invite Code" },
        { now: "Number Registered", after: "Users Registered" },
        { now: "Action", after: "Manage" },
        { now: "Copy invite link", after: "Copy Link", look: "button" },
        { now: "Qr code", after: "QR Code", look: "button" },
        { now: "Add Code", after: "Add QR Code", look: "title" },
      ],
    },
  ],
}

/** 子帳號管理兩個頁籤的字，兩節共用 */
// prettier-ignore
const SUB_TABS: PortalWord[] = [
  { now: "Sub-Account Management", after: "Team Accounts", look: "tab" },
  { now: "Sub- Account Permission Management", after: "Role Permissions", look: "tab" },
]

/** 要改的字：子帳號管理 */
// prettier-ignore
export const PORTAL_WORDS_SUB: PortalWordPage = {
  no: "12",
  title: "子帳號管理",
  change: "R20 · Sub-Account Management",
  summary: "",
  crumbNow: "Sub-Account Management",
  crumb: "Home > Sub-Account Management > Team Accounts",
  blocks: [
    {
      no: "12.1",
      title: "子帳號管理（Team Accounts）",
      lead: "手機版有頁名、頁籤與新增，沒有列表。",
      words: [
        { now: "Role account", after: "Role" },
        {
          now: "Status", after: "Status",
          cases: [
            { when: "正常", now: "Normal", after: "Normal" },
            { when: "停用", now: "Block Up", after: "Deactivated" },
            { when: "其他狀態", now: "Unknown", after: "Unknown" },
          ],
        },
        { now: "Add Time", after: "Date Created" },
        { now: "Google CAPTCHA", after: "2FA QR Code", look: "button" },
        ...SUB_TABS,
      ],
    },
    {
      no: "12.2",
      title: "子帳號角色權限管理（Role Permissions）",
      lead: "手機版有頁名、頁籤與新增，沒有列表。",
      waits: [{ label: BACKEND_LABEL, text: "勾選權限時的選單名稱是後端給的，請後端跟著改[[2.1]]" }],
      crumb: "Home > Sub-Account Management > Role Permissions",
      words: [
        { now: "Role name", after: "Role" },
        { now: "Add Time", after: "Date Created" },
        ...SUB_TABS,
      ],
    },
  ],
}
