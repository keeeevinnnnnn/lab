import { toPortalSection } from "./constants"
import { PORTAL_SPLIT_BLOCKS, PORTAL_SPLIT_NO } from "./splitWords"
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
        "**新字**照運營的表格，一個字都沒有動。表格沒寫、由我們補的，列在[[19.3]]與改字清單的備註。",
        "**舊字**是線上現在的英文。12 月 10 日那次更新已經先改過 26 條，所以運營文件寫的舊字，有些跟這裡不一樣。",
        "同一個欄位在電腦版表格、手機版卡片、手機版明細彈窗、匯出檔都用同一個新字。匯出檔有三處例外：\n· 充值記錄的帳號：畫面是 Username，匯出檔是 Account\n· 近期注單的輸贏：畫面是 Win/Loss，匯出檔是 Win\n· 會員報表的活動與紅包金額：畫面合成 Bonus Amount，匯出檔維持兩欄",
        "各章沒有列到、也不在會跟著變的頁[[2.5]]裡的字，維持原樣。",
        "有些位置畫面會自動把每個字的第一個字母變大寫：存的是 Valid bet，看到的是 Valid Bet。對字時看畫面。",
      ],
    },
  ],
}

/** 對照程式後整理出來的三節，運營文件沒有 */
const DIGEST_ITEMS: SpecItem[] = [
  {
    no: PORTAL_SPLIT_NO,
    title: "同一個字，不同地方改成不同的新字",
    isDigest: true,
    copyNote: "索引，新的字以各頁的那一節為準",
    isBoard: true,
    blocks: PORTAL_SPLIT_BLOCKS,
  },
  {
    no: "2.5",
    title: "會跟著變、運營沒提到的頁",
    isDigest: true,
    copyNote: "索引，運營文件沒有列到這些頁",
    blocks: [
      {
        type: "text",
        text: "這些字在別的頁也用同一筆，一改就一起變。參考做法是讓它們一起變，同一個東西在每一頁叫同一個名字。\n佣金提現頁除外：運營寫明不做任何改動，跟它共用的字要拆開[[19.2#20|第 20 條]]。\n有兩處不會自己變，那一頁的程式也要換：投注站投注記錄，與 Note 改成 Remarks 的每一頁[[17.1#Note]]。",
      },
      {
        type: "table",
        head: ["哪一頁、哪個彈窗", "跟著變的字"],
        // prettier-ignore
        rows: [
          { cells: ["投注站投注記錄", "跟投注記錄一樣[[14.1]][[14.2]]。這幾個字，那一頁的程式也要換：\n· 類型篩選的 All、Please select type\n· 狀態篩選的 All\n· Order Number、Note、Win Amount"] },
          { cells: ["下級代理頁", "Number of Players → No. of Players\nNumber of Downline Agents → Sub-Agents\nnation → Country\nAdd Time → Date Created\nSince Last Login → Last Active，Not logged → –\n狀態的 Frozen → Freeze，Disabled → Deactivated"] },
          { cells: ["新增代理的表單", "nation → Country"] },
          { cells: ["新增、編輯子帳號的表單", "Role account → Role\n狀態的 Disabled → Deactivated"] },
          { cells: ["新增、編輯角色的表單", "Role name → Role"] },
          { cells: ["新增邀請碼的彈窗", "Invitation Code → Invite Code"] },
          { cells: ["個人中心", "Current Balance → Balance\nNote → Remarks"] },
          { cells: ["充值表單的確認彈窗", "Recharge Amount → Deposit Amount"] },
          { cells: ["提現確認彈窗", "Turnover check → Turnover Requirement\nActual Withdrawal Amount → Requested Amount、Withdraw amount → Withdrawal Amount，還沒決定[[18.1#4|第 4 題]]"] },
          { cells: ["查看流水的彈窗", "Turnover check → Turnover Requirement"] },
          { cells: ["出款彈窗，在提現記錄裡", "Account Info → Account\nReal Name → Full Name\nValid bet amount → Valid Bet Amount\nWithdrawal amount → Withdrawal Amount\nNote → Remarks\nActual Withdrawal Amount → Requested Amount，還沒決定[[18.1#4|第 4 題]]"] },
          { cells: ["實名驗證表單", "Remark → Remarks"] },
          { cells: ["新增佣金方案的彈窗", "Action → Manage\nMain agent who is using this program → Agents Using This Plan"] },
          { cells: ["查看佣金方案的彈窗", "Action → Manage"] },
          { cells: ["佣金報表的結算與查看彈窗", "Total Valid Bet → Valid Bet Amount\nFinal settlement → Final Settlement"] },
          { cells: ["串關明細的彈窗", "Detail → Bet Detail"] },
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
