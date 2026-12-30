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
        { now: "Agent Report", after: "Agent Performance Report", look: "menu", note: "運營看到的舊字：Delegate Report", also: "頁名" },
        { now: "Funds Details", after: "Transaction History", look: "menu", also: "頁名、匯出檔的檔名" },
        { now: "Betting Station Redemption Records", after: "Station Transfer History", look: "menu", also: "頁名" },
        { now: "Cash Balance Report", after: "Balance Ledger", look: "menu", note: "運營看到的舊字：Cash Level Report", also: "頁名、匯出檔的檔名" },
        { now: "Recharge Record", after: "Deposit Record", look: "menu", note: "充值頁裡的頁籤要用複數 Deposit Records[[11.1#Recharge Record]]，跟選單是兩個字", also: "頁名、匯出檔的檔名" },
        { now: "Verification Identity", after: "KYC", look: "menu", note: "實名驗證表單的標題維持 Verification Identity，要分開", also: "頁名" },
      ],
    },
    {
      no: "2.3",
      title: "麵包屑",
      lead: "電腦版現在是「Location > 頁名」，改版後從 Home 開頭，有寫頁籤的跟著目前的頁籤換。\n手機版照舊只有頁名，沒有前面幾層：充值與提現跟著頁籤換成 Deposit、Withdraw，代理的會員頁是 No. of Players，其他頁是選單上的名字。\n最後三條運營沒有列到，照同一個規則寫[[19.3#30|第 30 條]]。佣金提現不改。\n**不只換字**：要多出一層結構。",
      words: [
        { now: "Location > Agent Management", after: "Home > Main Agent Management", look: "crumb", note: "選單依角色叫 Main Agent Management 或 Agent Management，頁名現在一律是 Agent Management" },
        { now: "Location > Username", after: "Home > Main Agent Management > No. of Players", look: "crumb", note: "代理的會員頁。現在的頁名跟表格的 Username 欄名是同一筆字，要換成用 No. of Players 那一筆，不要直接改 Username。\n從別頁點進來的這種頁，標題不會自動變大寫，選單存的是小寫的 management，要一起改成大寫開頭" },
        { now: "Location > Player Management", after: "Home > Player Management", look: "crumb" },
        { now: "Location > Invitation Code Generator", after: "Home > Invitation Codes", look: "crumb" },
        { now: "Location > Station Report", after: "Home > Station Report", look: "crumb" },
        { now: "Location > Agent Report", after: "Home > Agent Performance Report", look: "crumb", note: "有頁籤，但運營沒把頁籤寫進麵包屑，照原文" },
        { now: "Location > Player Report", after: "Home > Player Report", look: "crumb", note: "有頁籤，但運營沒把頁籤寫進麵包屑，照原文" },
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
        { now: "Location > Agent", after: "Home > Main Agent Management > Sub-Agents", look: "crumb", note: "下級代理頁，在代理列表點 Sub-Agents 進來的那一頁" },
        { now: "Location > Password Management", after: "Home > Password Management", look: "crumb", note: "頁籤不寫進來。密碼太弱、登入後要求先改密碼的那一頁也是這一條" },
        { now: "Location > Betting Station Bet Record", after: "Home > Betting Station Bet Record", look: "crumb", note: "頁籤不寫進來，第一個頁籤的名字就跟頁名一樣" },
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
      lead: "只改這一欄的字，怎麼驗證都不變。這一欄只在 Account Login 頁籤，是選填的，沒有開通驗證器的人也看得到。",
      words: [
        { now: "", after: "Authenticator Code", note: "**不只換字**：登入頁現在每一欄都只有提示文字、沒有標籤，這一欄要多出一行標籤" },
        { now: "Google CAPTCHA", after: "Enter 6-digit code", look: "hint", note: "跟子帳號頁的「Google CAPTCHA」[[12.1#Google CAPTCHA]]要分開成兩個字" },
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
  { when: "整線停用", now: "DisabledAll", note: "運營沒有寫到" },
  { when: "其他狀態", now: "Unknown", after: "Unknown" },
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
      decided: ["大代理登入時，麵包屑寫 Home > Agent Management，跟大代理看到的選單一樣[[19.3#31|第 31 條]]"],
      words: [
        { now: "Account/Name/Email", after: "Enter username, name, email or phone", look: "hint", hold: "要等搜尋欄合併成一個，而且搜得到電話", note: "先換字的話，照著提示輸入電話會搜不到" },
        { now: "Number of Players", after: "No. of Players", also: "下級代理頁" },
        { now: "Number of Downline Agents", after: "Sub-Agents", also: "下級代理頁" },
        { now: "Status", after: "Status", cases: STATE_CASES, note: "手機版明細的同一欄叫 State，維持原樣[[19.2#21|第 21 條]]", also: "上面 Status 篩選的選項、下級代理頁、代理的會員頁、會員列表、改狀態的彈窗[[4.4]]。停用的字，新增與編輯子帳號的表單也用同一筆" },
        { now: "nation", after: "Country", also: "新增代理的表單、下級代理頁" },
        { now: "Add Time", after: "Date Created", also: "下級代理頁、代理的會員頁、子帳號管理的兩個頁籤" },
        { now: "Since Last Login", after: "Last Active", note: "運營文件的舊字寫 Last Login、Not logged in。「393days ago」少的空格，線上已經補上", cases: LOGIN_CASES, also: "下級代理頁、代理的會員頁、會員列表" },
        { now: "Note", after: "Remarks", note: "換成用下級代理頁已經在用的 Remarks 那一筆。不要直接改 Note，佣金提現和玩家網站還在用", also: "投注站兌換記錄、近期注單的手機版明細、個人中心、出款彈窗，各頁都要換過去" },
        { now: "Action", after: "Manage", also: "大部分頁的操作欄。近期注單與兩張佣金方案是另一筆，也要改[[15.11#Action]]；實名驗證頁是整個拿掉[[11.6#Action]]" },
        { now: "Recharge", after: "Deposit", look: "button", note: "電腦版列表上這顆鈕已經是 Deposit", also: "代理充值彈窗的標題、充值頁的頁籤與頁名" },
        { now: "Change password", after: "", look: "button", hold: "要等「忘記密碼」的需求上線，到時這顆鈕會拿掉", note: "手機版明細的同一顆鈕叫 Edit Password" },
      ],
    },
    {
      no: "4.2",
      title: "代理的充值彈窗",
      lead: "在代理列表按 Deposit 開的彈窗，按下確定再跳第二個。",
      decided: [
        "第二個彈窗的那一句，照運營在會員彈窗寫的新句子。上面那一行金額留著，所以金額會出現兩次[[19.3#29|第 29 條]]",
        "Credit Balance 是登入的人自己的可用額度，維持原字。會員的充值彈窗也有這個字，那邊還在等回覆[[18.1#12|第 12 題]]",
      ],
      words: [
        { now: "Recharge", after: "Deposit", look: "title", also: "手機版明細的按鈕[[4.1#Recharge]]、充值頁的頁籤與頁名" },
        { now: "Agent Account", after: "Agent", note: "跟會員充值彈窗的「Agent Account」要分開成兩個字" },
        { now: "Recharge Amount", after: "Deposit Amount", note: "兩個彈窗都有這個字", also: "會員的充值彈窗、充值表單、代理報表" },
        { now: "Please enter the deposit amount", after: "Enter amount", look: "hint", also: "會員的充值彈窗[[5.2#Please enter the deposit amount]]" },
        { now: "Confirm if you are deposite to Affiliate agent001?", after: "You are about to deposit ₱1,000.00 to affiliate agent001. Please confirm to proceed.", look: "line", note: "**不只換字**：現在是「一句話 + 帳號 + 問號」拼起來的，要改成整句帶金額與帳號。\n· 這一句現在會自動把每個字變大寫，要拿掉，不然帳號也會變成大寫開頭\n· ₱ 是示意，照系統的幣別代入" },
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
      decided: ["大代理登入時，麵包屑的第二層寫 Agent Management，跟代理列表一樣[[19.3#31|第 31 條]]"],
      words: [
        {
          now: "Online（欄名）", after: "Active Status", note: "欄名和格子裡的 Online 現在是同一筆字，要先拆開，不然欄名一改，格子裡也跟著變成 Active Status",
          cases: [
            { when: "會員現在在線上", now: "Online", note: "運營寫 Activated" },
            { when: "會員現在不在線上", now: "Offline", note: "運營寫 Deactivated" },
          ],
        },
        { now: "Current Balance", after: "Balance", also: "會員列表[[5.1#Current Balance]]、個人中心" },
        { now: "Status", after: "Status", cases: STATE_CASES, note: "審核中與註銷的會員，這一頁顯示 Unknown，會員列表顯示 Under Review、Removed，現在就是這樣", also: "代理列表[[4.1#Status]]、下級代理頁、會員列表、改狀態的彈窗[[4.4]]。停用的字，新增與編輯子帳號的表單也用同一筆" },
        { now: "Add Time", after: "Date Created", also: "代理列表、下級代理頁、子帳號管理的兩個頁籤" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES, also: "代理列表、下級代理頁、會員列表" },
      ],
    },
    {
      no: "4.4",
      title: "代理的帳號狀態變更彈窗",
      lead: "在代理列表按 Status 開的彈窗。每個選項底下多一行說明，版面要跟著改，說明的字取自參考圖。",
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
      words: [
        { now: "Please enter account/name", after: "Enter username, name, email or phone", look: "hint", hold: "要等搜尋欄合併成一個，而且搜得到電話", note: "先換字的話，照著提示輸入電話會搜不到" },
        {
          now: "Online（欄名）", after: "Active Status", note: "欄名和格子裡的 Online 現在是同一筆字，要先拆開，不然欄名一改，格子裡也跟著變成 Active Status",
          cases: [
            { when: "會員現在在線上", now: "Online", note: "運營在這一頁只寫了欄名" },
            { when: "會員現在不在線上", now: "Offline", note: "運營在這一頁只寫了欄名" },
          ],
        },
        { now: "Current Balance", after: "Balance", also: "代理的會員頁[[4.3#Current Balance]]、個人中心" },
        { now: "Status", after: "Status", cases: PLAYER_STATE_CASES, also: "上面 Status 篩選的選項、代理列表[[4.1#Status]]、下級代理頁、代理的會員頁、改狀態的彈窗" },
        { now: "Invitation Code", after: "Invite Code", also: "邀請碼管理的欄名與新增彈窗[[6.1#Invitation Code]]" },
        { now: "Registration Time", after: "Date Registered", note: "運營看到的舊字：Add Time", also: "上面 Time 篩選的選項" },
        { now: "Since Last Login", after: "Last Active", cases: LOGIN_CASES, note: "運營看到的舊字：Last Login。旁邊幾欄時間沒有值時是 --，跟這一欄的 – 不一樣，維持原樣", also: "代理列表[[4.1#Since Last Login]]、下級代理頁、代理的會員頁" },
        { now: "Count of Deposit/Withdrawal", after: "Deposits / Withdrawals" },
        { now: "Total Deposit Amount", after: "Deposit Amount" },
        { now: "Total Withdrawal", after: "Withdrawals" },
        { now: "Last Login IP", after: "Last IP", phone: [{ now: "Last login IP" }] },
        { now: "Register IP", after: "IP Address" },
        {
          now: "KYC Status", after: "KYC Status", note: "驗證通過在充值、提現、實名驗證三頁叫 Approved，是另一筆字，維持原樣[[19.2#21|第 21 條]]",
          cases: [
            { when: "沒有驗證，或驗證被拒絕", now: "Not vertified", after: "Not Verified" },
            { when: "驗證通過", now: "verified", after: "Verified" },
            { when: "其他四種", now: "Review pending、Verification failed、Additional Info、Under Review", after: "Review pending、Verification failed、Additional Info、Under Review" },
          ],
          also: "充值、提現、實名驗證三頁的 Not vertified",
        },
        { now: "Action", after: "Manage", note: "投注站登入時，電腦版沒有這一欄；手機版明細的 Deposit 鈕每一種登入都有", also: PORTAL_ACTION_ALSO },
      ],
    },
    {
      no: "5.2",
      title: "會員的充值彈窗",
      lead: "運營要求標題是 Deposit，線上已經是了，不用改。",
      words: [
        { now: "Agent Account", after: "Account", note: "跟代理充值彈窗的「Agent Account」要分開成兩個字" },
        { now: "Recharge Amount", after: "Deposit Amount", also: "代理的充值彈窗[[4.2#Recharge Amount]]、充值表單、代理報表" },
        { now: "Please enter the deposit amount", after: "Enter amount", look: "hint", also: "代理的充值彈窗[[4.2#Please enter the deposit amount]]" },
        { now: "Credit Balance: 0", after: "Current Balance: PHP 0.00", look: "line", note: "**不只換字**：多了幣別與兩位小數，數字從藍色改成灰色；位置已經在輸入框下方，不用搬。\n· PHP 是示意，照系統的幣別代入\n· 代理的充值彈窗、充值表單、個人中心也用同一筆字，要分開" },
        { now: "Login password", after: "Account Password", note: "新增代理的表單也用同一筆，運營在那裡保留 Login Password，要分開成兩個字" },
        { now: "Upline", after: "Username", hold: "運營寫在 R8，但會員的充值彈窗沒有 Upline 這一欄[[19.2#13|第 13 條]]" },
      ],
    },
    {
      no: "5.3",
      title: "會員充值的確認彈窗",
      decided: ["句子下面那一行金額留著，所以金額會出現兩次[[19.3#29|第 29 條]]"],
      words: [
        { now: "Hint", after: "Confirmation", look: "title", note: "實名驗證與密碼管理的彈窗現在用同一個字，要分開，不跟著變。運營看到的舊字：Tips" },
        { now: "Confirm if you are deposite to membership 【player001】？", after: "You are about to deposit ₱1,000.00 to affiliate player001. Please confirm to proceed.", look: "line", note: "**不只換字**：現在是「一句話 + 帳號 + 問號」拼起來的，要改成整句帶金額與帳號。₱ 是示意，照系統的幣別代入" },
        { now: "", after: "You are about to withdraw ₱1,000.00 …", look: "line", hold: "提款用的句子。程式裡沒有會員的提款彈窗，等有這個彈窗再加[[19.2#15|第 15 條]]" },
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
        { now: "Invitation Code", after: "Invite Code", note: "運營寫在會員列表，這裡用的是同一筆字", also: "會員列表[[5.1#Invitation Code]]" },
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
  summary: "運營的麵包屑把兩個頁籤叫 Team Accounts、Role Permissions，頁籤本身的字不改[[19.2#11|第 11 條]]。",
  crumbNow: "Sub-Account Management",
  crumb: "Home > Sub-Account Management > Team Accounts",
  blocks: [
    {
      no: "12.1",
      title: "子帳號管理（Team Accounts）",
      decided: ["停用的子帳號，列表現在寫 Block Up，跟其他頁一起改成 Deactivated[[19.3#32|第 32 條]]"],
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
        { now: "Google CAPTCHA", after: "2FA QR Code", look: "button", note: "跟登入頁的「Google CAPTCHA」[[3.1#Google CAPTCHA]]要分開成兩個字" },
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
