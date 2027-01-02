import { PORTAL_LOCAL_LANGS } from "../constants"
import { PORTAL_WORDING_FILES } from "../contentFiles"
import { findPortalLayerSource } from "../fileWords"
import { toPortalFileBlocks, toPortalFrontend, toPortalQa } from "./blocks"
import {
  getPortalFileNames,
  getPortalFileNos,
  getPortalFileRows,
  getPortalWords,
  PORTAL_HANDOFF_BLOCKS,
} from "./words"
import type {
  SpecHandoff,
  SpecRole,
  SpecScope,
} from "@/components/SpecPage/handoff/types"
import type { SpecBlock } from "@/components/SpecPage/types"

/** 改字清單是哪幾章 */
const FILE_NOS = new Set(PORTAL_WORDING_FILES.map(({ no }) => no))

/** 章節開頭那段話：第 2 章是教人看圖的，改字清單只有前端用得到 */
const getIntro = (no: string, role: SpecRole) =>
  no === "2" || (role === "qa" && FILE_NOS.has(no)) ? "" : undefined

/** 左側選單那一節，後端要照著改名 */
const MENU = PORTAL_HANDOFF_BLOCKS.get("2.1")

/** 一節給某個團隊的內容 */
const getBlocks = (no: string, role: SpecRole, { kind }: SpecScope) => {
  const found = PORTAL_HANDOFF_BLOCKS.get(no)
  if (!found)
    return role === "frontend"
      ? toPortalFileBlocks(no, kind === "all")
      : undefined
  const { block, crumb } = found
  return role === "qa"
    ? toPortalQa(block, crumb)
    : toPortalFrontend(block, crumb)
}

/** 每一條麵包屑的第一層怎麼改 */
const getHomeBlocks = (nos: string[]): SpecBlock[] => {
  const hasCrumb = nos.some((no) => {
    const found = PORTAL_HANDOFF_BLOCKS.get(no)
    return (
      found && getPortalWords(found.block, found.crumb).some((it) => it.isCrumb)
    )
  })
  const source = findPortalLayerSource("Home", ["Location"])
  const [row] = source ? getPortalFileRows([source]) : []
  return hasCrumb && row
    ? [
        { type: "text", text: "### 麵包屑的第一層" },
        {
          type: "notes",
          items: [
            `${row.now} 換成 ${row.after}`,
            ...row.how.split("<br>"),
            ...(row.keep ? [`不要動：${row.keep}`] : []),
          ],
        },
      ]
    : []
}

/** 前端：表裡寫的改法各是什麼意思，只放用得到的 */
const getTail = (nos: string[], role: SpecRole, { kind }: SpecScope) => {
  if (role !== "frontend" || kind === "all") return []
  const used = getPortalFileNos(nos)
  const blocks = PORTAL_WORDING_FILES.flatMap((section) => {
    const items = section.items.filter(({ no }) => used.has(no))
    if (!items.length) return []
    return [
      { type: "text" as const, text: `### ${section.title}` },
      { type: "text" as const, text: section.summary },
      ...items.flatMap(({ no, title, blocks: [lead] }) =>
        lead?.type === "text" && !section.no.startsWith("15")
          ? [
              {
                type: "text" as const,
                text: `**${title}**：${getPortalFileNames(nos, no)}`,
              },
              {
                type: "text" as const,
                // 複製出去的表沒有「換哪裡」這一欄，寫在「怎麼改」裡
                text: lead.text.replace(
                  "「換哪裡」指到的那一節",
                  "「怎麼改」裡「換在」寫的地方",
                ),
              },
            ]
          : [],
      ),
    ]
  })
  const all = [...blocks, ...getHomeBlocks(nos)]
  return all.length ? [{ title: "去哪裡改", blocks: all }] : []
}

/** 三個團隊都要知道的 */
const RULES = [
  "只改代理後台。電腦版與手機版都要換，有匯出的頁，匯出檔也要換；手機版沒有麵包屑。",
  "沒列到的字不變。跟運營的文件或參考圖不一樣時，照這份。",
  "英文先上。拿掉中文、加三種新語言這次不做，還缺譯文與兩種語言代碼。",
  "三種譯文是初稿，還沒請母語的人看過。寫「沒列」的是還沒有譯文，顯示英文。",
  "agent001、player001 與金額是例子；₱ 與 PHP 照系統的幣別代入。",
]

/** 代理後台的規格怎麼分給前端、後端、QA */
export const PORTAL_HANDOFF: SpecHandoff = {
  slug: "agent-portal-wording",
  about:
    "代理後台這次換一套英文用字；語言從 English、简体中文兩種，改成 English、Filipino、Cebuano、Taglish 四種。",
  rules: {
    frontend: [
      ...RULES,
      "「語系檔的名稱」是現在那一筆的；要新增的那一筆還沒有名稱。B857 這種字母加數字的是試算表編號。",
      "字都直接改前端的檔。寫「檔與試算表」的，試算表那一筆也要改，不然下次同步會把舊的字蓋回來。",
    ],
    backend: [
      "只改代理後台。",
      "英文先上，不等後端。下面每一件做好了，前端才接著換。",
    ],
    qa: [
      ...RULES,
      "這次驗英文，三種新語言加上時再驗。",
      "比對英文時不分大小寫：有些位置會自動把每個字變大寫，檔案裡存 Enter 6-digit code，畫面看到 Enter 6-Digit Code，不算錯。",
      "中文的版面跟英文一起變，例如一欄拆成兩欄、多一行標題；有幾個字也會換成另一種中文。中文只驗三件事：看得懂、沒有變成英文或代碼、沒有空白。",
    ],
  },
  teams: {
    "15": ["frontend"],
    "16": ["frontend"],
    "17": ["frontend"],
    "17.4": ["frontend", "qa"],
  },
  getBlocks,
  getIntro,
  getTail,
  tasks: [
    {
      title: "三種新語言要的語言代碼與訊息譯文",
      text: "· 給 Cebuano 與 Taglish 的語言代碼，前端才能告訴後端現在是哪一種；Filipino 已經有\n· 成功與失敗的訊息補上三種譯文\n· 還沒有譯文的，回英文",
      at: ["1.1", "1.3"],
    },
    {
      title: "搜尋要查得到電話號碼",
      text: "代理列表與會員列表的搜尋框，提示文字要寫「帳號、名稱、信箱、電話都能查」。接口說明寫的是前三種都能查，只缺電話。前端等這件做好，才換那句提示文字。",
      at: ["4.1", "5.1"],
    },
    {
      title: "角色權限裡的選單名稱，跟著選單改名",
      text: "勾選權限時看到的選單名稱是後端給的，前端改不到。選單改成這幾個字：",
      at: ["12.2"],
      blocks: [
        {
          type: "table",
          head: ["現在", "改成", ...PORTAL_LOCAL_LANGS],
          rows: MENU
            ? getPortalWords(MENU.block).map(({ now, after, locals }) => ({
                cells: [now, after, ...locals],
              }))
            : [],
        },
      ],
    },
  ],
}
