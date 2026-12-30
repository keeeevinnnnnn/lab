import { toPortalSection } from "./constants"
import { PORTAL_WORDS_SHELL } from "./wordsAccount"
import type { SpecItem, SpecSection } from "@/components/SpecPage/types"

/** 新字與舊字的來源，與套用到哪裡 */
const RULE_ITEM: SpecItem = {
  no: "2.1",
  title: "新字照誰的、套用到哪裡",
  blocks: [
    {
      type: "notes",
      items: [
        "**新字**照運營的表格，一個字都沒有動。表格沒寫、取自參考圖或由我們推的，那個字的說明會寫出來。",
        "**舊字**是線上現在的英文。12 月 10 日那次更新已經先改過 26 條，跟運營文件寫的舊字不一樣時，說明會寫出運營看到的是哪一個。",
        "同一個欄位在電腦版表格、手機版卡片、手機版明細彈窗、匯出檔都用同一個新字。",
        "各章沒有列到、也不在會跟著變的頁[[2.5]]裡的字，維持原樣。",
        "有些位置畫面會自動把每個字的第一個字母變大寫：存的是 Valid bet，看到的是 Valid Bet。對字時看畫面。",
      ],
    },
  ],
}

/** 對照程式後整理出來的三節，運營文件沒有 */
const DIGEST_ITEMS: SpecItem[] = [
  {
    no: "2.4",
    title: "現在共用、要拆開的字",
    isDigest: true,
    copyNote: "給開發的索引，新的字以各頁的那一節為準",
    blocks: [
      {
        type: "text",
        text: "這些字現在好幾個地方共用同一筆，運營要它們在不同地方變成不同的新字。只改一筆，另一個地方就會錯。\n三種新語言的譯文在改字清單，前端檔案的[[17.1]]，試算表的[[16.3]]。",
      },
      {
        type: "table",
        head: ["現在", "改版後", "維持原字的地方"],
        versions: { now: 0, after: 1, isMixed: true },
        // prettier-ignore
        rows: [
          { cells: ["Agent Account", "代理充值彈窗 → **Agent**\n會員充值彈窗 → **Account**", "佣金報表、佣金提現、代理報表、會員報表，代理的改密碼、改狀態與佣金配置彈窗，代理列表的手機版明細"] },
          { cells: ["Credit Balance", "會員充值彈窗 → **Current Balance**", "代理充值彈窗、充值表單、個人中心"] },
          { cells: ["Login password", "會員充值彈窗 → **Account Password**", "新增代理的表單"] },
          { cells: ["Amount after transaction", "資金明細 → **Balance**\n現金額度報表 → **Balance After**", "佣金提現"] },
          { cells: ["Number of Bets（會員報表）", "體育報表 → **Bets Placed/Count**\n第三方遊戲報表 → **Bets Placed**", ""] },
          { cells: ["Number of Bets（已結算）", "會員報表 → **Settled Bets/Count**\n代理報表的手機版明細與總計 → **Single Bets**", ""] },
          { cells: ["Bet Count（體育報表的手機版明細與總計）", "會員報表 → **Bets Placed/Count**\n代理報表 → **Bets Placed**，換成用電腦版那一筆", ""] },
          { cells: ["Bet Amount（手機版明細與總計的投注區）", "代理報表、會員報表的體育報表 → **Stake Amount**", "投注站報表、會員報表電腦版的已結算區、投注記錄、投注站投注記錄"] },
          { cells: ["Bet Amount（手機版明細與總計的已結算區）", "代理報表的體育報表 → **Stake Amount**", "會員報表的體育報表、兩張報表的第三方遊戲報表"] },
          { cells: ["Bet Amount (Settled Area)", "代理報表的手機版卡片 → **Stake Amount (Settled Area)**", "會員報表的手機版卡片"] },
          { cells: ["Event amount、packet amount", "代理報表與會員報表的匯出檔 → **Promotion Amount**、**Bonus Packet Amount**\n會員報表 → 合成 **Bonus Amount**", ""] },
          { cells: ["Time（列表）", "投注站兌換記錄 → **Transfer Time**\n提現記錄 → **Withdrawal Time**", ""] },
          { cells: ["Time（佣金報表）", "表格的欄名與手機版卡片 → **Settlement Time**", "佣金報表的篩選、直屬會員管理、會員報表、資金明細、佣金提現"] },
          { cells: ["Transaction Amount", "充值記錄 → **Deposit Amount**", "資金明細、投注站兌換記錄、佣金提現"] },
          { cells: ["Fee", "充值記錄 → **Fee Amount**", "提現記錄裡的出款彈窗"] },
          { cells: ["Withdraw amount", "提現記錄 → **Amount Withdrawn**\n提現表單、提現確認彈窗 → **Withdrawal Amount**", ""] },
          { cells: ["Order Number（投注記錄）", "投注記錄、投注站投注記錄、投注站兌換記錄的篩選 → **Order No.**", "佣金提現"] },
          { cells: ["Note", "代理列表、投注站兌換記錄、近期注單與投注站近期注單的手機版明細、個人中心、出款彈窗 → **Remarks**，換成用下級代理頁已經有的那一筆", "佣金提現"] },
          { cells: ["Payment method", "提現記錄 → **Payment Method**", "佣金提現"] },
          { cells: ["Action", "實名驗證 → **拿掉**\n其他頁 → **Manage**", ""] },
          { cells: ["Recharge Record", "選單與頁名 → **Deposit Record**\n頁籤 → **Deposit Records**", ""] },
          { cells: ["Withdrawal record", "選單與頁名 → **Withdrawal Record**\n頁籤 → **Withdrawal Records**", "佣金提現"] },
          { cells: ["Google CAPTCHA", "登入頁 → **Enter 6-digit code**\n子帳號管理 → **2FA QR Code**", ""] },
          { cells: ["Online", "欄名 → **Active Status**\n欄位的值 → **Activated**，會員列表的值要不要換還沒決定[[18.1#5|第 5 題]]", ""] },
          { cells: ["Verification Identity", "選單與頁名 → **KYC**", "實名驗證表單的標題"] },
          { cells: ["Real-name authentication", "實名驗證頁的按鈕 → **Start KYC Verification**", "充值與提現兩個表單查看 KYC 的彈窗標題"] },
          { cells: ["Hint", "會員充值的確認彈窗 → **Confirmation**", "實名驗證、密碼管理的彈窗"] },
          { cells: ["All（三方投注記錄）", "狀態篩選 → **All Status**\n類型篩選打開後的第一個選項 → **All Types**", "子帳號管理的狀態篩選"] },
          { cells: ["All（近期注單）", "類型篩選 → **All Types**", "玩家網站"] },
          { cells: ["Win Amount", "三方投注記錄的手機版卡片 → **Win/Loss**，換成用電腦版那一筆", "串關明細彈窗"] },
          { cells: ["Please select type", "三方投注記錄的類型篩選 → **All Types**", "佣金提現的新增銀行卡"] },
        ],
      },
      {
        type: "notes",
        items: [
          "看起來是同一個字、其實已經是好幾筆的，不用拆：代理報表與會員報表的 Recharge discount/fee；第三方遊戲報表與體育報表的 Bet Count；報表與投注記錄的 Stake。",
        ],
      },
    ],
  },
  {
    no: "2.5",
    title: "會跟著變、運營沒提到的頁",
    isDigest: true,
    copyNote: "索引，運營文件沒有列到這些頁",
    blocks: [
      {
        type: "text",
        text: "這些字在別的頁也用同一筆，一改就一起變。參考做法是讓它們一起變，同一個東西在每一頁叫同一個名字。\n佣金提現頁除外：運營寫明不做任何改動，跟它共用的字要拆開[[2.4]]。",
      },
      {
        type: "table",
        head: ["改了什麼", "會跟著變的頁"],
        // prettier-ignore
        rows: [
          { cells: ["投注記錄的欄名與篩選", "投注站投注記錄。新增一筆或換成用另一筆的字不會自己變，那一頁的程式也要換：\n· 類型篩選的 All、Please select type\n· 狀態篩選的 All\n· Order Number、Note、Win Amount"] },
          { cells: ["代理列表的 No. of Players、Sub-Agents、Country、Date Created、Last Active 與狀態", "下級代理頁"] },
          { cells: ["Current Balance → Balance", "個人中心、代理的會員頁"] },
          { cells: ["Invitation Code → Invite Code", "邀請碼管理的列表與新增彈窗"] },
          { cells: ["Rebate Amount → Player Rebate Amount", "三方投注記錄、兩個頁籤的總計、會員報表的第三方遊戲報表"] },
          { cells: ["Remark → Remarks", "充值記錄的列表與匯出檔、實名驗證表單"] },
          { cells: ["Actual Withdrawal Amount → Requested Amount", "提現確認彈窗、提現記錄裡的出款彈窗"] },
          { cells: ["Turnover check → Turnover Requirement", "提現確認彈窗、查看流水的彈窗"] },
          { cells: ["Account Info → Account", "提現記錄裡的出款彈窗、充值記錄的匯出檔"] },
          { cells: ["Real Name → Full Name\nValid bet amount → Valid Bet Amount", "提現記錄裡的出款彈窗"] },
          { cells: ["Frozen → Freeze", "代理列表、下級代理頁、代理的會員頁、會員列表的狀態"] },
          { cells: ["Disabled → Deactivated", "代理列表、下級代理頁、代理的會員頁、會員列表的狀態，新增與編輯子帳號的表單"] },
          { cells: ["Deactivate → Deactivated", "充值、提現、實名驗證三個表單的帳號狀態"] },
          { cells: ["Action → Manage", "充值表單、提現表單、提現記錄、邀請碼管理、子帳號管理的兩個頁籤、佣金方案的新增與明細彈窗"] },
          { cells: ["Action → Manage（另一筆）", "近期注單、兩張佣金方案的列表"] },
        ],
      },
    ],
  },
  {
    no: "2.6",
    title: "先後關係",
    isDigest: true,
    copyNote: "只列事實，要不要分批上線由產品決定",
    blocks: [
      {
        type: "notes",
        items: [
          "英文換字不用等譯文，沒有待確認的字可以先做。",
          "三種新語言的譯文要照新的英文翻，所以英文定稿之後才能翻完。",
          "換英文、拿掉中文、加三種新語言是三件事，程式上互不相擋。要不要同一天上線還沒定[[18.2#14|第 14 題]]。",
          "角色權限裡的選單名稱、成功與失敗的訊息由後端給，要後端一起排。",
        ],
      },
      {
        type: "text",
        text: "下面這些字要等別的功能一起上，先換字會跟畫面對不上。那些功能不在這份。",
      },
      {
        type: "table",
        head: ["字", "在哪", "要等什麼"],
        // prettier-ignore
        rows: [
          { cells: ["Enter username, name, email or phone", "代理列表、會員列表的搜尋欄", "搜尋欄合併成一個，而且搜得到電話"] },
          { cells: ["Change password（拿掉按鈕，手機版叫 Edit Password）", "代理列表", "運營寫明由「忘記密碼」那項需求取代"] },
          { cells: ["You are about to withdraw ₱1,000.00 …", "會員的提款彈窗", "這個彈窗還不存在"] },
        ],
      },
    ],
  },
]

/** 選單改名與麵包屑兩節 */
const SHELL_SECTION = toPortalSection(PORTAL_WORDS_SHELL)

/** 規格內容：每一頁都適用的規則、選單與麵包屑 */
export const PORTAL_WORDING_COMMON: SpecSection = {
  ...SHELL_SECTION,
  items: [RULE_ITEM, ...SHELL_SECTION.items, ...DIGEST_ITEMS],
}
