import type {
  PortalCell,
  PortalMenuItem,
  PortalPair,
  PortalShotPlan,
} from "./shotTypes"
import { PORTAL_SHOTS_ACCOUNT } from "./shotsAccount"
import { PORTAL_SHOTS_RECORD } from "./shotsRecord"
import { PORTAL_SHOTS_REPORT } from "./shotsReport"
import type {
  PortalPending,
  PortalWord,
  PortalWordBlock,
  PortalWordCase,
  PortalWordingState,
  PortalWordLook,
  PortalWordPage,
} from "./types"
import {
  PORTAL_WORDS_AGENT,
  PORTAL_WORDS_INVITE,
  PORTAL_WORDS_LOGIN,
  PORTAL_WORDS_PLAYER,
  PORTAL_WORDS_SUB,
} from "./wordsAccount"
import { PORTAL_LOCAL_WORDS } from "./wordsLocal"
import { PORTAL_WORDS_CASHIER, PORTAL_WORDS_RECORD } from "./wordsRecord"
import {
  PORTAL_WORDS_AGENT_REPORT,
  PORTAL_WORDS_BET,
  PORTAL_WORDS_COMMISSION,
  PORTAL_WORDS_PLAYER_REPORT,
  PORTAL_WORDS_STATION,
} from "./wordsReport"
import type { SpecBookGroup } from "@/components/SpecBook/types"
import type {
  SpecBlock,
  SpecItem,
  SpecSection,
} from "@/components/SpecPage/types"

/** 每一頁要改的字，照章號排 */
export const PORTAL_WORD_PAGES: PortalWordPage[] = [
  PORTAL_WORDS_LOGIN,
  PORTAL_WORDS_AGENT,
  PORTAL_WORDS_PLAYER,
  PORTAL_WORDS_INVITE,
  PORTAL_WORDS_STATION,
  PORTAL_WORDS_AGENT_REPORT,
  PORTAL_WORDS_PLAYER_REPORT,
  PORTAL_WORDS_RECORD,
  PORTAL_WORDS_CASHIER,
  PORTAL_WORDS_SUB,
  PORTAL_WORDS_COMMISSION,
  PORTAL_WORDS_BET,
]

/** 每一節的大圖怎麼畫，key 是小節編號 */
export const PORTAL_SHOTS: Record<string, PortalShotPlan> = {
  ...PORTAL_SHOTS_ACCOUNT,
  ...PORTAL_SHOTS_RECORD,
  ...PORTAL_SHOTS_REPORT,
}

/** 現在沒有的字，在規格表與改字清單裡的寫法 */
export const PORTAL_NONE = "（現在沒有）"

/** 規格表說明欄開頭，標明這個字在畫面上是什麼 */
const PORTAL_LOOK_LABELS: Record<PortalWordLook, string> = {
  field: "欄名",
  value: "欄位的值",
  hint: "提示文字",
  tab: "頁籤",
  button: "按鈕",
  title: "標題",
  line: "整句",
  menu: "選單",
  crumb: "麵包屑",
}

/** 內容的四個分類 */
export const PORTAL_WORDING_GROUPS: Record<string, SpecBookGroup> = {
  語言切換: { lead: "有哪幾種語言、在哪裡切、切了之後哪些字會變。" },
  英文用字: {
    lead: "英文版每一頁要改的字，一頁一章。舊字與新字畫在同一張圖上，圖是照後台重畫的，不是截圖，數字是假的。",
  },
  改字清單: {
    lead: "給改檔的人照著改，從前面各章整理出來，一筆字只列一次。先列只改前端檔案的，再列要改試算表的，最後列要先動程式的。",
  },
  要回答的題目: {
    lead: "對照線上畫面與程式之後，還要有人回答的題目，與沒有特別意見就照做的事。",
    isNotes: true,
  },
}

/** 語言切換的示意畫面，key 是情境 */
const STATES: Record<string, PortalWordingState> = {
  "lang.where": {
    view: "where",
    caption: "在哪裡切換語言：登入後與登入頁",
  },
  "lang.mixed": {
    view: "mixed",
    caption:
      "切到 Filipino 之後：有譯文的字換掉，沒有譯文的字顯示英文（標虛線的）。",
  },
}

/** 某個情境的畫面狀態 */
export const getPortalWordingState = (
  scene: string,
): PortalWordingState | undefined => STATES[scene]

/** 可以切過去的畫面，都從規格內容點過去 */
export const PORTAL_WORDING_SCENES = Object.entries(STATES).map(
  ([value, state]) => ({
    value,
    label: state.caption,
    isHidden: true as const,
  }),
)

/** 這個字運營寫了但這次不做，說明裡會標出來 */
export const isPortalHold = ({ note }: PortalWord) =>
  !!note?.includes("**這次不做**")

/** 第幾個小節最上面的麵包屑，沒有就是不在頁面裡，或同一章前面放過了 */
export const getPortalCrumb = (
  { crumbNow, crumb, blocks }: PortalWordPage,
  at: number,
): PortalPair | undefined => {
  const block = blocks[at]
  const after = block?.crumb ?? crumb
  if (!after) return undefined
  if (blocks.slice(0, at).some((prev) => (prev.crumb ?? crumb) === after))
    return undefined

  return { now: `Location > ${block?.crumbNow ?? crumbNow}`, after }
}

/** 小節名稱旁的小籤：有表格的寫改了幾欄，不在欄名上的字另外算；沒有表格的寫改了幾個字 */
const getPortalBadge = ({ no, words }: PortalWordBlock) => {
  const shot = PORTAL_SHOTS[no]?.shots[0]
  if (shot?.kind !== "page") {
    /** 這次真的要改的字有幾個 */
    const count = words.filter((word) => !isPortalHold(word)).length
    return count ? `改 ${count} 個字` : "這次不做"
  }
  /** 改過的欄名 */
  const names = shot.columns.flatMap(({ name }) =>
    typeof name === "string" ? [] : name,
  )
  /** 不在欄名上的字有幾個 */
  const rest = words.filter((_, i) => !names.includes(i + 1)).length

  return `改 ${names.length} 欄，共 ${shot.columns.length} 欄${rest ? `，另改 ${rest} 個字` : ""}`
}

/** 改版後清單的四種語言，照這個順序 */
export const PORTAL_LANGS_AFTER = ["English", "Filipino", "Cebuano", "Taglish"]

/** 要翻的三種新語言，跟譯文同一個順序 */
export const PORTAL_LOCAL_LANGS = PORTAL_LANGS_AFTER.slice(1)

/** 新英文 → 三種譯文 */
const LOCALS = new Map<string, string[]>(Object.entries(PORTAL_LOCAL_WORDS))

/** 一個新字的三種譯文，沒有譯文的三格都寫同一句 */
const getPortalLocals = (after: string, rest: string) =>
  LOCALS.get(after) ?? PORTAL_LOCAL_LANGS.map(() => rest)

/** 一處會出現的每一種情況 → 一張表，名稱寫這是哪一處；格子裡的字才接著列譯文 */
const toPortalCaseBlocks = (
  name: string,
  cases: PortalWordCase[] = [],
  hasLocals = false,
): SpecBlock[] =>
  cases.length
    ? [
        { type: "text", text: `「${name}」有 ${cases.length} 種情況：` },
        {
          type: "table",
          head: [
            "什麼情況",
            "現在",
            "改版後",
            ...(hasLocals ? PORTAL_LOCAL_LANGS : []),
          ],
          rows: cases.map(({ when, now, after = "還沒決定", note }) => ({
            cells: [
              when,
              now,
              [after, note].filter(Boolean).join("。"),
              ...(hasLocals
                ? getPortalLocals(after, now === after ? "英文不變" : after)
                : []),
            ],
          })),
        },
      ]
    : []

/** 一個字 → 連譯文的一列；底下多一行的，那一行自己一列 */
const toPortalCardRows = (word: PortalWord) => {
  const { now, after, look = "field", note, also, cases } = word
  const [first = "", ...lines] = after.split("\n")
  const isSame = now === first

  return [
    {
      cells: [
        now || PORTAL_NONE,
        first,
        ...getPortalLocals(first, isSame ? "英文不變" : ""),
        [
          PORTAL_LOOK_LABELS[look],
          isSame && cases && "名稱不變，格子裡的字會變",
          note,
          also && `一起變的：${also}`,
        ]
          .filter(Boolean)
          .join("。"),
      ],
    },
    ...lines.map((line) => ({
      cells: [
        PORTAL_NONE,
        line,
        ...getPortalLocals(line, ""),
        `${first} 底下多的一行`,
      ],
    })),
  ]
}

/** 字卡版一節的內容：麵包屑 → 要改的字 → 各種情況 → 先不要改的 → 我們先定的 */
const toPortalCardBlocks = ({
  lead,
  words,
  crumbCases,
  decided = [],
}: PortalWordBlock): SpecBlock[] => {
  /** 要等別的功能的字 */
  const waits = words.filter(({ wait }) => wait)

  return [
    ...(lead ? [{ type: "text" as const, text: lead }] : []),
    ...toPortalCaseBlocks("麵包屑", crumbCases),
    {
      type: "table",
      head: ["現在", "改版後", ...PORTAL_LOCAL_LANGS, "說明"],
      rows: words.filter(({ wait }) => !wait).flatMap(toPortalCardRows),
    },
    ...words.flatMap(({ after, cases }) =>
      toPortalCaseBlocks(after, cases, true),
    ),
    ...(waits.length
      ? [
          { type: "text" as const, text: "這次先不要改的：" },
          {
            type: "table" as const,
            head: ["現在", "之後改成", ...PORTAL_LOCAL_LANGS, "要等什麼"],
            rows: waits.map(({ now, after, wait, note }) => ({
              cells: [
                now,
                after || "（拿掉）",
                ...getPortalLocals(after, "（拿掉）"),
                [wait, note].filter(Boolean).join("。"),
              ],
            })),
          },
        ]
      : []),
    ...(decided.length
      ? [
          { type: "text" as const, text: "運營沒寫，沒有意見就照做的：" },
          { type: "notes" as const, items: decided },
        ]
      : []),
  ]
}

/** 一塊要改的字 → 規格的一個小節：畫面上是大圖，表格給複製全文、參照與指回來的句子用 */
const toPortalItem = (block: PortalWordBlock, isCard = false): SpecItem => {
  const { no, title, lead, words, phoneWords = [] } = block
  if (isCard)
    return { no, title, isBoard: true, blocks: toPortalCardBlocks(block) }

  /** 這一塊混著好幾種東西，要在說明開頭標出是什麼 */
  const isMixed = new Set(words.map(({ look }) => look)).size > 1
  /** 每個字的說明 */
  const notes = words.map(({ now, after, note, look = "field" }) =>
    [isMixed && now !== after && PORTAL_LOOK_LABELS[look], note]
      .filter(Boolean)
      .join("。"),
  )
  /** 這一塊有沒有說明 */
  const hasNote = notes.some(Boolean)

  return {
    no,
    title,
    isBoard: true,
    badge: getPortalBadge(block),
    blocks: [
      ...(lead ? [{ type: "text" as const, text: lead }] : []),
      {
        type: "table",
        head: ["現在", "改版後", ...(hasNote ? ["說明"] : [])],
        rows: words.map(({ now, after }, i) => ({
          cells: [
            now || PORTAL_NONE,
            after || "（拿掉）",
            ...(hasNote ? [notes[i] ?? ""] : []),
          ],
        })),
      },
      ...(phoneWords.length
        ? [
            {
              type: "text" as const,
              text: "手機版的明細與總計存的是另一筆字，要一起換：",
            },
            {
              type: "notes" as const,
              items: phoneWords.map(({ now, after }) => `${now} → ${after}`),
            },
          ]
        : []),
    ],
  }
}

/** 一個頁面要改的字 → 規格的一章 */
export const toPortalSection = (page: PortalWordPage): SpecSection => ({
  no: page.no,
  title: page.title,
  change: page.change,
  group: "英文用字",
  summary: page.summary,
  hint: page.isCard
    ? "紫色是這次要改的字，橘色是還不能改的，點了看說明"
    : "點粉紫色的字，看三種譯文與改哪個檔",
  items: page.blocks.map((block) => toPortalItem(block, page.isCard)),
})

/** 每一頁的字，一頁一章 */
export const PORTAL_WORDING_PAGE_SECTIONS =
  PORTAL_WORD_PAGES.map(toPortalSection)

/** 圖上一格要改的字的代號 */
export const getPortalCellKey = (cell: Exclude<PortalCell, string>) => {
  if (typeof cell === "number") return `${cell}`
  if ("of" in cell) return `${cell.of} ${cell.now}`
  return `${cell.now} → ${cell.after}`
}

/** 圖上還不能動的字，旁邊標的字 */
export const PORTAL_PENDING_LABELS: Record<PortalPending, string> = {
  wait: "先不要改",
  ask: "還沒決定",
}

/** 整句的新字，跟舊字上下排才放得下 */
export const isPortalLongWord = (after: string) => after.length > 60

/** 大圖一次展開全部的字時的代號 */
export const PORTAL_BOARD_ALL_WORDS = "all"

/** 現在清單的兩種語言，照線上的順序 */
export const PORTAL_LANGS_NOW = ["简体中文", "English"]

/** 語言切換那兩張側邊欄露出來的最後幾項 */
export const PORTAL_LANG_MENU: (PortalMenuItem & { name: string })[] = [
  { icon: "chart", name: "Player Report" },
  { icon: "chart", name: "Commission Report" },
  { icon: "coin", name: "Withdrawal Record" },
  { icon: "users", name: "Sub-Account Management" },
  { icon: "lock", name: "Password Management" },
]

/** 切到菲律賓語的投注站兌換記錄：有譯文的寫成一對，沒有譯文的只有英文 */
// prettier-ignore
export const PORTAL_MIXED_COLUMNS: { name: string | PortalPair; values: string[] }[] = [
  { name: { now: "Username", after: "Pangalan ng Miyembro" }, values: ["player001", "player002"] },
  { name: "Order No", values: ["ST2026120100", "ST2026120099"] },
  { name: "Time", values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
  { name: { now: "Transfer Out Platform", after: "Platform ng Paglipat Palabas" }, values: ["Station A", "Station C"] },
  { name: { now: "Transfer In Platform", after: "Platform ng Paglipat Papasok" }, values: ["Station B", "Station A"] },
  { name: "Transaction Amount", values: ["500.00", "300.00"] },
  { name: { now: "Status", after: "Status" }, values: ["Success", "Success"] },
  { name: "Date Processed", values: ["2026-12-01 20:15", "2026-12-01 19:41"] },
  { name: { now: "Note", after: "Remark" }, values: ["-", "-"] },
]

/** 切到菲律賓語那一頁的麵包屑 */
export const PORTAL_MIXED_CRUMB: PortalPair = {
  now: "Location > Betting Station Redemption Records",
  after: "Lokasyon > Mga Tala ng Pagpapalit sa Betting Station",
}
