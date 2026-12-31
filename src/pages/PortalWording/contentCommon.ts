import { toPortalSection } from "./constants"
import { PORTAL_SPLIT_BLOCKS, PORTAL_SPLIT_NO } from "./splitWords"
import { PORTAL_WORDS_SHELL } from "./wordsAccount"
import type { SpecItem, SpecSection } from "@/components/SpecPage/types"

/** 新字與舊字的來源，與套用到哪裡 */
const RULE_ITEM: SpecItem = {
  no: "2.1",
  title: "跟運營文件或參考圖不一樣時，以這裡為準",
  blocks: [
    {
      type: "notes",
      items: [
        "**新字**照運營的表格。**舊字**是線上現在的英文，12 月 10 日改過 26 條，所以有些跟運營文件寫的不一樣。",
        "電腦版、手機版、匯出檔用同一個新字，例外寫在那一節。",
        "篩選的名稱與提示文字原本是同一個英文的，兩個都換；下拉選項跟表格用同一個字。",
        "其餘的字維持原樣：圖上沒有標記，「圖上沒畫」與會一起變的那張表[[2.5]]也沒有寫到的。",
        "有些位置會自動變成大寫開頭：存的是 Valid bet，看到的是 Valid Bet。對字時看畫面。",
      ],
    },
  ],
}

/** 對照程式後整理出來的兩節，運營文件沒有 */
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
    title: "沒有自己的章，但會一起變的頁",
    isDigest: true,
    copyNote: "索引，運營文件沒有列到這些頁",
    blocks: [
      {
        type: "notes",
        // prettier-ignore
        items: [
          "這些頁用的是同一批字，會一起變，也要測。",
          "有兩處不會自己變，那一頁的程式也要換：投注站投注記錄，與 Note 改成 Remarks 的每一頁[[17.1#Note]]。",
          "**佣金提現頁整頁不動**，它跟別頁共用的九個字要拆開，不然會跟著變：Agent Account、Amount after transaction、Time、Transaction Amount、Order Number、Note、Payment method、Withdrawal record、Please select type。\n怎麼拆寫在改字清單[[16.3#Order Number#Please select type|兩個字]][[17.1#Agent Account#Amount after transaction#Time#Note#Payment method#Withdrawal record|六個字]][[17.2#Transaction Amount/Fee|一個字]]。",
        ],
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
          { cells: ["查看子帳號的彈窗", "Role account → Role"] },
          { cells: ["新增、編輯、查看角色的彈窗", "Role name → Role"] },
          { cells: ["新增邀請碼的彈窗", "Invitation Code → Invite Code"] },
          { cells: ["個人中心", "Current Balance → Balance\nNote → Remarks"] },
          { cells: ["充值表單的確認彈窗", "Recharge Amount → Deposit Amount"] },
          { cells: ["提現確認彈窗", "Turnover check → Turnover Requirement\nActual Withdrawal Amount、Withdraw amount 先不要改[[18.1#4|第 4 題]]"] },
          { cells: ["查看流水的彈窗", "Turnover check → Turnover Requirement"] },
          { cells: ["出款彈窗，在提現記錄裡", "Account Info → Account\nReal Name → Full Name\nValid bet amount → Valid Bet Amount\nWithdrawal amount → Withdrawal Amount\nNote → Remarks\nActual Withdrawal Amount 先不要改[[18.1#4|第 4 題]]"] },
          { cells: ["實名驗證表單", "Remark → Remarks"] },
          { cells: ["新增佣金方案的彈窗", "Action → Manage"] },
          { cells: ["查看佣金方案的彈窗", "Action → Manage\nMain agent who is using this program → Agents Using This Plan"] },
          { cells: ["佣金報表的結算與查看彈窗", "Total Valid Bet → Valid Bet Amount\nFinal settlement → Final Settlement"] },
          { cells: ["串關明細的彈窗", "Detail → Bet Detail"] },
          { cells: ["密碼太弱、登入後要求先改密碼的那一頁", "麵包屑的 Location > Password Management → Home > Password Management"] },
        ],
      },
    ],
  },
]

/** 選單改名與麵包屑兩節 */
const SHELL_SECTION = toPortalSection(PORTAL_WORDS_SHELL)

/** 規格內容：每一頁都適用的規則 → 選單與麵包屑 → 整理出來的兩節 */
export const PORTAL_WORDING_COMMON: SpecSection = {
  ...SHELL_SECTION,
  items: [RULE_ITEM, ...SHELL_SECTION.items, ...DIGEST_ITEMS],
}
