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

/** 章節開頭那段話：第 2 章是教人看圖的、第 18 章是寫給 PM 的，改字清單只有前端用得到 */
const getIntro = (no: string, role: SpecRole) =>
  ["2", "18"].includes(no) || (role === "qa" && FILE_NOS.has(no))
    ? ""
    : undefined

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
  "換英文現在就能做。拿掉中文、加三種新語言先別動，要等運營、產品、後端。",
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
      "試算表的新分頁還沒開好之前，直接改前端的檔，要改的字一樣。",
    ],
    backend: [
      "只改代理後台。",
      "換英文現在就能做。拿掉中文、加三種新語言，要等運營、產品、後端都好了才上。",
    ],
    qa: [
      ...RULES,
      "現在先驗英文。拿掉中文之前，切到中文看到的跟現在一樣；三種新語言上線才驗。",
    ],
  },
  teams: {
    "15": ["frontend"],
    "16": ["frontend"],
    "17": ["frontend"],
    "17.4": ["frontend", "qa"],
    "19": [],
  },
  getBlocks,
  getIntro,
  getTail,
  tasks: [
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
