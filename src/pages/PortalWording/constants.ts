import { PORTAL_WORDING_OPEN } from "./contentOpen"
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
  PortalBoardRow,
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

/** 手機版的另一筆字沒寫在哪裡時，就是在這裡 */
export const PORTAL_PHONE_PLACE = "手機版明細"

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
    lead: "給改字的人照著改，從前面各章整理出來，一筆字只列一次。先列要放進試算表新分頁的，再列試算表原本就有的，最後列要先動程式的。",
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

/** 待確認的題目問到的每一列，寫成「小節#列名」 */
const ASKED_ROWS = new Set(
  PORTAL_WORDING_OPEN.items
    .flatMap(({ blocks }) => blocks)
    .flatMap((block) => (block.type === "table" ? block.rows : []))
    .flatMap(({ cells }) => [
      ...cells.join("\n").matchAll(/\[\[([^\]|]+#[^\]|]+)/g),
    ])
    .map(([, row]) => row),
)

/** 這個新字還有題目沒回，先不能換；拆成幾個的可以只有其中一個沒定 */
export const isPortalAsked = (
  no: string,
  { now, askedOnly }: PortalWord,
  after: string,
) =>
  ASKED_ROWS.has(`${no}#${now || PORTAL_NONE}`) &&
  (!askedOnly || askedOnly === after)

/** 一節裡還沒決定的字，或可以直接改的字；只有其中一個沒定的，拆開各放一邊 */
const pickPortalWords = (no: string, words: PortalWord[], isAsked: boolean) =>
  words.flatMap((word) => {
    const afters = word.after
      .split("\n")
      .filter((after) => isPortalAsked(no, word, after) === isAsked)

    return word.hold || !afters.length
      ? []
      : [{ ...word, after: afters.join("\n") }]
  })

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

/** 說明的每一句接成一段 */
const joinPortalNotes = (notes: (string | boolean | undefined)[]) =>
  notes.filter((note) => typeof note === "string" && note !== "").join("。")

/** 一個字 → 連譯文的一列：拆成幾個就幾列，手機版的另一筆與底下多的一行各自一列 */
const toPortalRows = (word: PortalWord) => {
  const {
    now,
    after,
    below,
    look = "field",
    more,
    phone = [],
    also,
    cases,
  } = word
  /** 每一個新字，麵包屑有好幾條的不拆 */
  const afters = look === "crumb" ? [after] : after.split("\n")

  return [
    ...afters.map((name) => ({
      cells: [
        now || PORTAL_NONE,
        name || "（拿掉）",
        ...getPortalLocals(name, now === name ? "英文不變" : ""),
        joinPortalNotes([
          PORTAL_LOOK_LABELS[look],
          now === name && !!cases && "名稱不變，格子裡的字會變",
          more && `不只換字：${more}`,
          also && `一起變的：${also}`,
        ]),
      ],
    })),
    ...phone.map(({ now, place = PORTAL_PHONE_PLACE }) => ({
      cells: [
        now,
        after,
        ...getPortalLocals(after, ""),
        `${place}的同一欄，存的是另一筆字`,
      ],
    })),
    ...(below
      ? [
          {
            cells: [
              PORTAL_NONE,
              below,
              ...getPortalLocals(below, ""),
              `${after} 底下多的一行`,
            ],
          },
        ]
      : []),
  ]
}

/** 一節的內容：麵包屑 → 要改的字 → 各種情況 → 還沒決定的 → 先不要改的 → 我們先定的 */
const toPortalBlocks = ({
  no,
  lead,
  words,
  crumbCases,
  decided = [],
}: PortalWordBlock): SpecBlock[] => {
  /** 這次先不要改的字 */
  const holds = words.filter(({ hold }) => hold)
  /** 還有題目沒回的字 */
  const asked = pickPortalWords(no, words, true)
  /** 可以直接改的字 */
  const ready = pickPortalWords(no, words, false)

  return [
    ...(lead ? [{ type: "text" as const, text: lead }] : []),
    ...toPortalCaseBlocks("麵包屑", crumbCases),
    ...(ready.length
      ? [
          {
            type: "table" as const,
            head: ["現在", "改版後", ...PORTAL_LOCAL_LANGS, "說明"],
            rows: ready.flatMap(toPortalRows),
          },
        ]
      : []),
    ...words.flatMap(({ after, cases }) =>
      toPortalCaseBlocks(after, cases, true),
    ),
    ...(asked.length
      ? [
          { type: "text" as const, text: "還沒決定的，等題目回了再改：" },
          {
            type: "table" as const,
            head: ["現在", "要改的話", ...PORTAL_LOCAL_LANGS, "說明"],
            rows: asked.flatMap(toPortalRows),
          },
        ]
      : []),
    ...(holds.length
      ? [
          { type: "text" as const, text: "這次先不要改的：" },
          {
            type: "table" as const,
            head: ["現在", "之後改成", ...PORTAL_LOCAL_LANGS, "為什麼先不改"],
            rows: holds.map(({ now, after, hold = "" }) => ({
              cells: [
                now || PORTAL_NONE,
                after || "（拿掉）",
                ...getPortalLocals(after, after ? "" : "（拿掉）"),
                hold,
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
const toPortalItem = (block: PortalWordBlock): SpecItem => ({
  no: block.no,
  title: block.title,
  isBoard: true,
  blocks: toPortalBlocks(block),
})

/** 一個頁面要改的字 → 規格的一章 */
export const toPortalSection = (page: PortalWordPage): SpecSection => ({
  no: page.no,
  title: page.title,
  change: page.change,
  group: "英文用字",
  summary: page.summary,
  hint: "紫色是這次要改的字，橘色是還不能改的，點了看說明",
  items: page.blocks.map(toPortalItem),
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
  hold: "先不要改",
  ask: "還沒決定",
}

/** 全部列出來：接連幾列「還有哪裡會一起變」寫的一樣就切成一段 */
export const getPortalAlsoRuns = (rows: PortalBoardRow[]) =>
  rows.reduce<PortalBoardRow[][]>((runs, row) => {
    const last = runs[runs.length - 1]
    if (last?.[0]?.also !== row.also || !last) return [...runs, [row]]
    return [...runs.slice(0, -1), [...last, row]]
  }, [])

/** 等回覆的一題怎麼稱呼 */
export const getPortalAskName = ({ row }: { row?: string }) => `第 ${row} 題`

/** 整句的新字，跟舊字上下排才放得下 */
export const isPortalLongWord = (after: string) => after.length > 60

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
