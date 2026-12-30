import type {
  PortalCell,
  PortalColumnState,
  PortalMenuItem,
  PortalPageShot,
  PortalShot,
  PortalShotPlan,
} from "./shotTypes"
import { PORTAL_SHOTS_ACCOUNT } from "./shotsAccount"
import { PORTAL_SHOTS_RECORD } from "./shotsRecord"
import { PORTAL_SHOTS_REPORT } from "./shotsReport"
import type {
  PortalWord,
  PortalWordBlock,
  PortalWordingState,
  PortalWordLook,
  PortalWordPage,
} from "./types"
import {
  PORTAL_WORDS_AGENT,
  PORTAL_WORDS_INVITE,
  PORTAL_WORDS_LOGIN,
  PORTAL_WORDS_PLAYER,
  PORTAL_WORDS_SHELL,
  PORTAL_WORDS_SUB,
} from "./wordsAccount"
import { PORTAL_WORDS_CASHIER, PORTAL_WORDS_RECORD } from "./wordsRecord"
import {
  PORTAL_WORDS_AGENT_REPORT,
  PORTAL_WORDS_BET,
  PORTAL_WORDS_COMMISSION,
  PORTAL_WORDS_PLAYER_REPORT,
  PORTAL_WORDS_STATION,
} from "./wordsReport"
import type { SpecBookGroup } from "@/components/SpecBook/types"
import type { SpecItem, SpecSection } from "@/components/SpecPage/types"

/** 每一頁要改的字，照章號排 */
const PORTAL_WORD_PAGES: PortalWordPage[] = [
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
    lead: "英文版每一頁要改的字，一頁一章。點任一列，右邊會標出那個字。",
  },
  整理稿: {
    lead: "這一區是我們整理的，不是規格：對照線上畫面與程式之後，還要產品或運營回答的事。",
    isNotes: true,
  },
  改字清單: {
    lead: "給改檔的人照著改，從前面各章整理出來，一筆字只列一次。先列只改前端檔案的，再列要改試算表的。",
  },
}

/** 語言切換的示意畫面 */
const LANG_STATES: Record<string, PortalWordingState> = {
  "lang.list.now": {
    kind: "lang",
    view: "listNow",
    caption:
      "現在：語言在側邊欄最後一項，點開是英文與簡體中文，前面各有一面國旗。",
  },
  "lang.list.after": {
    kind: "lang",
    view: "listAfter",
    caption:
      "改版後：點頭像，選單裡多一項 Language Preference，點開是四種語言，沒有國旗。",
  },
  "lang.login.now": {
    kind: "lang",
    view: "loginNow",
    caption: "現在：登入頁右上角可以切語言，手機版只顯示一面國旗。",
  },
  "lang.login.keep": {
    kind: "lang",
    view: "loginKeep",
    caption: "做法之一：語言下拉留著，換成四種語言，拿掉國旗。",
    isOpen: true,
  },
  "lang.login.after": {
    kind: "lang",
    view: "loginAfter",
    caption: "做法之一：語言下拉整個拿掉，登入之後才能切。",
    isOpen: true,
  },
  "lang.mixed": {
    kind: "lang",
    view: "mixed",
    caption:
      "切到 Filipino 之後：有譯文的字換掉，沒有譯文的字顯示英文（標虛線的）。",
  },
}

/** 某一塊的示意畫面：整塊一張，每個字各一張 */
const getPortalWordStates = (
  page: PortalWordPage,
): [string, PortalWordingState][] =>
  page.blocks.flatMap((block) => [
    [
      block.no,
      {
        kind: "word",
        page,
        block,
        focus: null,
        caption: `${block.title}的示意畫面`,
      },
    ],
    ...block.words.map((word, i): [string, PortalWordingState] => [
      `${block.no}#${i}`,
      {
        kind: "word",
        page,
        block,
        focus: i,
        caption: `「${word.now || "（現在沒有）"}」改成「${word.after.replace("\n", "」與「") || "（拿掉）"}」`,
      },
    ]),
  ])

/** 每個情境對應的畫面狀態 */
const STATES: Record<string, PortalWordingState> = {
  ...LANG_STATES,
  ...Object.fromEntries(
    [PORTAL_WORDS_SHELL, ...PORTAL_WORD_PAGES].flatMap(getPortalWordStates),
  ),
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

/** 一塊要改的字 → 規格的一個小節：現在的字、改成、說明 */
const toPortalItem = (block: PortalWordBlock): SpecItem => {
  /** 這一塊混著好幾種東西，不是欄名的要在說明開頭標出來 */
  const isMixed = new Set(block.words.map((word) => word.look)).size > 1

  return {
    no: block.no,
    title: block.title,
    blocks: [
      ...(block.lead ? [{ type: "text" as const, text: block.lead }] : []),
      {
        type: "table",
        head: ["現在的字", "改成", "說明"],
        rows: block.words.map((word, i) => ({
          cells: [
            word.now || "（現在沒有）",
            word.after || "（拿掉）",
            [isMixed && word.look && PORTAL_LOOK_LABELS[word.look], word.note]
              .filter(Boolean)
              .join("。"),
          ],
          scene: `${block.no}#${i}`,
        })),
      },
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
  scene: page.blocks[0]?.no,
  items: page.blocks.map(toPortalItem),
})

/** 每一頁的字，一頁一章 */
export const PORTAL_WORDING_PAGE_SECTIONS =
  PORTAL_WORD_PAGES.map(toPortalSection)

/** 每一塊的示意畫面怎麼畫 */
const PORTAL_SHOTS: Record<string, PortalShotPlan> = {
  ...PORTAL_SHOTS_ACCOUNT,
  ...PORTAL_SHOTS_RECORD,
  ...PORTAL_SHOTS_REPORT,
}

/** 這一張（或其中一部分）有沒有放第幾個字，頁籤停在第幾個不算 */
const hasPortalWord = (node: unknown, no: number): boolean => {
  if (node === no) return true
  if (typeof node !== "object" || node === null) return false
  return Object.entries(node).some(
    ([key, value]) => key !== "active" && hasPortalWord(value, no),
  )
}

/** 這一張（或其中一部分）標了幾處改過的字，別節在改的也算 */
const countPortalMarks = (node: unknown): number => {
  if (typeof node === "number") return 1
  if (typeof node !== "object" || node === null) return 0
  if ("now" in node && "after" in node) return 1
  return Object.entries(node).reduce(
    (sum, [key, value]) =>
      key === "active" ? sum : sum + countPortalMarks(value),
    0,
  )
}

/**
 * 一張示意畫面改了多少，給上方說明用：
 * columns → 表格每一欄的狀態，照左右順序，沒有表格就是空的
 * count → 改了幾欄，沒有表格時是畫面上標了幾處
 */
export const getPortalShotChanges = (
  shot: PortalShot,
  focus: number | null,
) => {
  /** 表格的欄 */
  const cols = shot.kind === "page" ? (shot.columns ?? []) : []

  return {
    columns: cols.map(({ name, values }): PortalColumnState => {
      if (focus !== null && hasPortalWord([name, values], focus + 1))
        return "focus"
      return typeof name === "string" ? "same" : "changed"
    }),
    count: cols.length
      ? cols.filter(({ name }) => typeof name !== "string").length
      : // 電腦版的一頁，最上面的麵包屑也改了
        countPortalMarks(shot) + (shot.kind === "page" ? 1 : 0),
  }
}

/** 這一塊要畫哪一張：一張以上時，換成有正在講的那個字的 */
export const getPortalShot = (no: string, focus: number | null) => {
  const plan = PORTAL_SHOTS[no]
  const shots = plan?.shots ?? []
  const wordNo = focus === null ? 0 : focus + 1

  return {
    shot: shots.find((item) => hasPortalWord(item, wordNo)) ?? shots[0],
    /** 這個字畫不出來的原因 */
    absent: plan?.absent?.[wordNo],
    /** 這個字不只換字，短標怎麼寫 */
    mark: plan?.marks?.[wordNo],
  }
}

/** 一格字在某個版本有哪幾行，這個版本沒有就是空的 */
export const getPortalCellLines = (
  cell: PortalCell,
  words: PortalWord[],
  isAfter: boolean,
): string[] => {
  if (typeof cell === "string") return [cell]
  const pair = typeof cell === "number" ? words[cell - 1] : cell
  if (!pair) return []
  // 括號裡是規格表用來區分同名的補充，不是畫面上的字
  const text = isAfter ? pair.after : pair.now.replace(/（.*）$/, "")

  return text.split("\n").filter(Boolean)
}

/** 改版後拆成幾行時，在每一種畫面上是什麼意思 */
export const PORTAL_SPLIT_MARKS: Partial<Record<PortalShot["kind"], string>> = {
  page: "拆成兩欄",
  dialog: "多一行說明",
  crumb: "每個頁籤一條",
}

/** 直的畫面左右並排，其餘上下疊 */
export const PORTAL_SIDE_KINDS: PortalShot["kind"][] = ["menu", "phone", "form"]

/** 改版後清單的四種語言，照這個順序 */
export const PORTAL_LANGS_AFTER = ["English", "Filipino", "Cebuano", "Taglish"]

/** 現在清單的兩種語言，照線上的順序 */
export const PORTAL_LANGS_NOW = ["简体中文", "English"]

/** 語言切換那兩張側邊欄露出來的最後幾項 */
export const PORTAL_LANG_MENU: PortalMenuItem[] = [
  { icon: "chart", name: "Player Report" },
  { icon: "chart", name: "Commission Report" },
  { icon: "coin", name: "Withdrawal Record" },
  { icon: "users", name: "Sub-Account Management" },
  { icon: "lock", name: "Password Management" },
]

/** 切到菲律賓語的投注站兌換記錄：有譯文的寫成一對，沒有譯文的只有英文 */
// prettier-ignore
export const PORTAL_MIXED_SHOT: PortalPageShot = {
  kind: "page",
  columns: [
    { name: { now: "Username", after: "Pangalan ng Miyembro" }, values: ["player001", "player002"] },
    { name: "Order No", values: ["ST2026120100", "ST2026120099"] },
    { name: "Time", values: ["2026-12-01 20:14", "2026-12-01 19:40"] },
    { name: { now: "Transfer Out Platform", after: "Platform ng Paglipat Palabas" }, values: ["Station A", "Station C"] },
    { name: { now: "Transfer In Platform", after: "Platform ng Paglipat Papasok" }, values: ["Station B", "Station A"] },
    { name: "Transaction Amount", values: ["500.00", "300.00"] },
    { name: { now: "Status", after: "Status" }, values: ["Success", "Success"] },
    { name: "Date Processed", values: ["2026-12-01 20:15", "2026-12-01 19:41"] },
    { name: { now: "Note", after: "Remark" }, values: ["-", "-"] },
  ],
}

/** 切到菲律賓語那一頁的麵包屑 */
export const PORTAL_MIXED_CRUMB: PortalCell = {
  now: "Location > Betting Station Redemption Records",
  after: "Lokasyon > Mga Tala ng Pagpapalit sa Betting Station",
}

/** 捲進畫面後，上下各留多少 */
const PORTAL_REVEAL_MARGIN = 24

/** 把正在講的字捲進示意畫面看得到的範圍，只捲畫面那一欄，不動左邊的規格 */
export const revealPortalWord = (el: Element) => {
  const box = el.closest(".specSection-aside")
  if (!box) return
  const own = el.getBoundingClientRect()
  const view = box.getBoundingClientRect()
  const top = Math.max(view.top, 0) + PORTAL_REVEAL_MARGIN
  const bottom =
    Math.min(view.bottom, window.innerHeight) - PORTAL_REVEAL_MARGIN

  if (own.top < top) box.scrollTop -= top - own.top
  else if (own.bottom > bottom) box.scrollTop += own.bottom - bottom
}

/** 正在講的那一欄不在畫面上 → 兩張表一起捲到那一欄 */
export const scrollPortalColumn = (
  board: Element,
  el: Element,
  isSmooth: boolean,
) => {
  const box = el.closest("[data-scroll]")
  const own = el.closest("th, td")?.getBoundingClientRect()
  if (!box || !own) return
  const view = box.getBoundingClientRect()
  if (own.left >= view.left && own.right <= view.right) return

  const left =
    box.scrollLeft + own.left - view.left - (view.width - own.width) / 2
  const behavior =
    isSmooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "smooth"
      : "auto"
  board
    .querySelectorAll("[data-scroll]")
    .forEach((item) => item.scrollTo({ left, behavior }))
}
