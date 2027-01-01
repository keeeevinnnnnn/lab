import {
  collectPortalCells,
  getPortalCellKey,
  isPortalCase,
  isPortalPair,
} from "./shotCells"
import type {
  PortalMenuItem,
  PortalPair,
  PortalScreenFilter,
  PortalShot,
  PortalShotPlan,
} from "./shotTypes"
import { PORTAL_SHOTS_ACCOUNT } from "./shotsAccount"
import { PORTAL_SHOTS_RECORD } from "./shotsRecord"
import { PORTAL_SHOTS_REPORT } from "./shotsReport"
import type {
  PortalWait,
  PortalWord,
  PortalWordBlock,
  PortalWordCase,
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
  SpecHint,
  SpecItem,
  SpecSection,
  SpecShotTone,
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
/** 要拿掉的字，在規格表與改字清單裡的寫法 */
export const PORTAL_GONE = "（拿掉）"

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
  語言切換: { lead: "有哪幾種語言、在哪裡切。" },
  英文用字: {
    lead: "一頁一章，沒有標記的字不用改。圖上是電腦版，手機版與匯出檔換同一個字，不一樣的寫在圖底下。圖是照後台重畫的，數字是假的。",
  },
  改字清單: {
    lead: "照著改檔用的，一筆字只列一次。",
  },
  要回答的題目: {
    lead: "還要有人回答的題目，與先照做、有意見再說的事。",
    isNotes: true,
  },
}

/** 語言切換的示意畫面：現在與改版後在哪裡切 */
export const PORTAL_LANG_SCENE = "lang.where"

/** 規格裡的示意畫面，只有語言切換那一張 */
export const PORTAL_WORDING_SCENES = [
  {
    value: PORTAL_LANG_SCENE,
    label: "在哪裡切換語言：登入後與登入頁",
    isHidden: true as const,
  },
]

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

/** 麵包屑每一層之間的記號 */
const CRUMB_SPLIT = " > "
/** 麵包屑這次沒改的那一層，譯文寫的字 */
const CRUMB_SAME = "（不變）"

/**
 * 一條麵包屑的三種譯文，一層一層查：
 * 這次沒改的那一層 → 寫「（不變）」
 * 「[tab name]」→ 跟著頁籤換，照寫
 */
export const getPortalCrumbLocals = (after: string) =>
  PORTAL_LOCAL_LANGS.map((_, i) =>
    after
      .split(CRUMB_SPLIT)
      .map(
        (name) =>
          LOCALS.get(name)?.[i] ?? (name.startsWith("[") ? name : CRUMB_SAME),
      )
      .join(CRUMB_SPLIT),
  )

/** 一個新字的三種譯文，沒有譯文的三格都寫同一句 */
export const getPortalLocals = (after: string, rest: string) =>
  after.includes(CRUMB_SPLIT)
    ? getPortalCrumbLocals(after)
    : (LOCALS.get(after) ?? PORTAL_LOCAL_LANGS.map(() => rest))

/** 改完的樣子上的字：lang 是 0 寫英文，1 起是三種譯文；沒有譯文的、麵包屑沒改的那一層照英文寫 */
export const getPortalDoneText = (after: string, lang: number) => {
  const local = getPortalLocals(after, after)[lang - 1]
  if (!local) return after

  const layers = after.split(CRUMB_SPLIT)
  return local
    .split(CRUMB_SPLIT)
    .map((name, i) => (name === CRUMB_SAME ? layers[i] : name))
    .join(CRUMB_SPLIT)
}

/** 第幾個字的哪幾種情況，圖上看不到的地方也會出現 */
const getPortalCasePlaces = (no: string, of: number) =>
  (PORTAL_SHOTS[no]?.strips ?? []).flatMap(({ place, cells }) => {
    const nows = cells.flatMap((cell) =>
      typeof cell === "object" && isPortalCase(cell) && cell.of === of
        ? cell.now
        : [],
    )
    return nows.length ? `${nows.join("、")} 也在${place}` : []
  })

/** 一處會出現的每一種情況 → 一張表，名稱寫這是哪一處；格子裡的字才接著列譯文，places 是還會出現在哪裡 */
const toPortalCaseBlocks = (
  name: string,
  cases: PortalWordCase[] = [],
  hasLocals = false,
  places: string[] = [],
): SpecBlock[] =>
  cases.length
    ? [
        {
          type: "text",
          text: `${[`「${name}」有 ${cases.length} 種情況`, ...places].join("，")}：`,
        },
        {
          type: "table",
          head: [
            "什麼情況",
            "現在",
            "改版後",
            ...(hasLocals ? PORTAL_LOCAL_LANGS : []),
          ],
          rows: cases.map(({ when, now, after }) => ({
            cells: [
              when,
              now,
              after,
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

/** 要先等誰做完，寫成一句 */
const toPortalWaitText = ({ label, text }: PortalWait) => `${label}：${text}`

/** 這個字在篩選列的哪裡 */
const getPortalFilterPlace = (filters: PortalScreenFilter[]) => {
  if (filters.some((filter) => "quicks" in filter)) return "日期的快捷鈕"
  // 沒另外寫提示文字的，提示文字也是這個字
  if (filters.some((filter) => "icon" in filter && !filter.hint))
    return "篩選的名稱與提示文字"
  return "篩選的名稱"
}

/** 這一欄在哪一個大欄底下，沒有大欄的表就沒有 */
const getPortalArea = (no: string, cell: number | PortalPair) => {
  const group = (PORTAL_SHOTS[no]?.shots ?? [])
    .flatMap((shot) => (shot.kind === "screen" ? (shot.columns ?? []) : []))
    .find(({ name }) => name === cell)?.group
  if (typeof group !== "number") return group

  return PORTAL_WORD_PAGES.flatMap(({ blocks }) => blocks).find(
    (block) => block.no === no,
  )?.words[group - 1]?.after
}

/** 這個字在畫面的每一處：圖上它是什麼 → 有名字的那幾張圖 → 圖上看不到的地方 */
const getPortalPlace = (
  no: string,
  cell: number | PortalPair,
  look: PortalWordLook = "field",
) => {
  const { strips = [], shots } = PORTAL_SHOTS[no] ?? { shots: [] }
  const key = getPortalCellKey(cell)
  /** 這一塊有沒有畫到這個字 */
  const hasCell = (node: unknown) =>
    collectPortalCells(node).some((item) => getPortalCellKey(item) === key)

  const label = PORTAL_LOOK_LABELS[look]
  const mains = shots.filter((shot) => !shot.name && hasCell(shot))
  const names = shots.flatMap((shot) =>
    shot.name && hasCell(shot)
      ? `${shot.name}${typeof cell === "number" ? `的${label}` : ""}`
      : [],
  )
  /** 畫到這個字的那幾格篩選 */
  const filters = mains
    .flatMap((shot) => (shot.kind === "screen" ? (shot.filters ?? []) : []))
    .filter(hasCell)
  const isColumn = mains.some(
    (shot) =>
      shot.kind !== "screen" || !filters.length || hasCell(shot.columns),
  )

  const area = getPortalArea(no, cell)

  return [
    ...(isColumn || (mains.length && look !== "field")
      ? [area ? `${area} 底下的${label}` : label]
      : []),
    ...(filters.length && look === "field"
      ? [getPortalFilterPlace(filters)]
      : []),
    ...names,
    ...strips.filter(({ cells }) => hasCell(cells)).map(({ place }) => place),
  ].join("、")
}

/** 一個字 → 連譯文的一列：拆成幾個就幾列，手機版的另一筆與底下多的一行各自一列 */
const toPortalRows = (word: PortalWord, place: string) => {
  const { now, after, below, more, wait, phone = [], cases } = word

  return [
    ...after.split("\n").map((name) => ({
      cells: [
        now || PORTAL_NONE,
        name || PORTAL_GONE,
        ...getPortalLocals(name, now === name ? "英文不變" : ""),
        joinPortalNotes([
          place,
          now === name && !!cases && "名稱不變，格子裡的字會變",
          more && `${PORTAL_MORES_LABEL}：${more}`,
          wait && toPortalWaitText(wait),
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

/** 圖上畫到、但列在別節的字，一個只留一次 */
const getPortalOthers = ({ no, words }: PortalWordBlock) =>
  collectPortalCells(PORTAL_SHOTS[no])
    .flatMap((cell) =>
      typeof cell === "object" && isPortalPair(cell) ? cell : [],
    )
    .filter(
      ({ now, after }, i, pairs) =>
        !words.some((word) => word.now === now && word.after === after) &&
        pairs.findIndex((it) => it.now === now && it.after === after) === i,
    )

/** 一節的內容：麵包屑 → 要改的字 → 各種情況 → 先不要改的 → 要先等誰 → 不只換字的 → 圖上沒畫的 → 裝的是什麼 */
const toPortalBlocks = (
  block: PortalWordBlock,
  crumb?: PortalPair,
): SpecBlock[] => {
  const { no, lead, words, crumbCases } = block
  const { waits = [], mores = [], unseen = [], contents = [] } = block
  /** 這次先不要改的字 */
  const holds = words.filter(({ hold }) => hold)
  /** 這次要改的字：麵包屑 → 這一節的 → 圖上畫到、列在別節的 */
  const rows = [
    // 每一種登入不一樣的麵包屑自己有一張表
    ...(crumb && !crumbCases
      ? toPortalRows(crumb, PORTAL_LOOK_LABELS.crumb)
      : []),
    ...words.flatMap((word, i) =>
      word.hold ? [] : toPortalRows(word, getPortalPlace(no, i + 1, word.look)),
    ),
    ...getPortalOthers(block).flatMap((pair) =>
      toPortalRows(pair, getPortalPlace(no, pair)),
    ),
  ]

  return [
    ...(lead ? [{ type: "text" as const, text: lead }] : []),
    ...toPortalCaseBlocks("麵包屑", crumbCases, true),
    ...(rows.length
      ? [
          {
            type: "table" as const,
            head: ["現在", "改版後", ...PORTAL_LOCAL_LANGS, "說明"],
            rows,
          },
        ]
      : []),
    ...words.flatMap(({ after, cases }, i) =>
      toPortalCaseBlocks(after, cases, true, getPortalCasePlaces(no, i + 1)),
    ),
    ...(holds.length
      ? [
          { type: "text" as const, text: "這次先不要改的：" },
          {
            type: "table" as const,
            head: ["現在", "要改的話", ...PORTAL_LOCAL_LANGS, "為什麼先不改"],
            rows: holds.map(({ now, after, hold = "" }) => ({
              cells: [
                now || PORTAL_NONE,
                after || PORTAL_GONE,
                ...getPortalLocals(after, after ? "" : PORTAL_GONE),
                hold,
              ],
            })),
          },
        ]
      : []),
    ...(waits.length
      ? [{ type: "notes" as const, items: waits.map(toPortalWaitText) }]
      : []),
    ...(mores.length
      ? [
          { type: "text" as const, text: `${PORTAL_MORES_LABEL}：` },
          { type: "notes" as const, items: mores },
        ]
      : []),
    ...(unseen.length
      ? [
          { type: "text" as const, text: `${PORTAL_UNSEEN_LABEL}：` },
          { type: "notes" as const, items: unseen },
        ]
      : []),
    ...(contents.length
      ? [
          { type: "text" as const, text: `${PORTAL_CONTENTS_LABEL}：` },
          { type: "notes" as const, items: contents },
        ]
      : []),
  ]
}

/** 第幾塊要改的字 → 規格的一個小節：畫面上是大圖，表格給複製全文、參照與指回來的句子用 */
const toPortalItem = (
  page: PortalWordPage,
  block: PortalWordBlock,
  at: number,
): SpecItem => ({
  no: block.no,
  title: block.title,
  isBoard: true,
  blocks: toPortalBlocks(block, getPortalCrumb(page, at)),
})

/** 圖上紫色的字叫什麼，並排時也是左邊那一張的名字 */
export const PORTAL_MARKED_LABEL = "要改的字"

/** 這次不動的字，旁邊標的字 */
export const PORTAL_HOLD_LABEL = "先不要改"

/** 不只換字，還要動程式或版面的 */
export const PORTAL_MORES_LABEL = "不只換字"

/** 圖沒有畫出來的事 */
export const PORTAL_UNSEEN_LABEL = "圖上沒畫"

/** 新字容易看錯時，講格子裡放的是什麼 */
export const PORTAL_CONTENTS_LABEL = "裝的是什麼"

/** 有大圖的章，卡頭的操作提示；這一章有先不要改的字才多放那一塊 */
const toPortalHint = ({ blocks }: PortalWordPage): SpecHint => ({
  marks: [
    { tone: "new", label: PORTAL_MARKED_LABEL },
    ...(blocks.some(({ words }) => words.some(({ hold }) => hold))
      ? [{ tone: "hold" as const, label: PORTAL_HOLD_LABEL }]
      : []),
  ],
  text: "點圖上的字看說明",
})

/** 一個頁面要改的字 → 規格的一章 */
export const toPortalSection = (page: PortalWordPage): SpecSection => ({
  no: page.no,
  title: page.title,
  change: page.change,
  group: "英文用字",
  summary: page.summary,
  hint: toPortalHint(page),
  items: page.blocks.map((block, i) => toPortalItem(page, block, i)),
})

/** 每一頁的字，一頁一章 */
export const PORTAL_WORDING_PAGE_SECTIONS =
  PORTAL_WORD_PAGES.map(toPortalSection)

/** 要在上面填寫或按確定的，旁邊多畫一張改完的樣子 */
export const PORTAL_PAIRED_KINDS: PortalShot["kind"][] = [
  "dialog",
  "form",
  "login",
  "cards",
]

/** 並排的兩張圖，右邊沒有標記那一張的名字 */
export const PORTAL_DONE_LABEL = "改完的樣子"

/** 語言切換的示意圖上方掛哪一種標籤 */
export const getPortalPaneTone = (
  isAfter: boolean,
  isOpen?: boolean,
): SpecShotTone => {
  if (isOpen) return "open"
  return isAfter ? "done" : "now"
}

/** 等回覆的題目，前面標的字 */
export const PORTAL_ASK_LABEL = "待確認"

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
