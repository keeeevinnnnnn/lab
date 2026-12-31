import {
  PORTAL_LANGS_AFTER,
  PORTAL_LANGS_NOW,
  PORTAL_WORDING_PAGE_SECTIONS,
} from "./constants"
import { PORTAL_WORDING_COMMON } from "./contentCommon"
import { PORTAL_WORDING_DECIDED } from "./contentDecided"
import { PORTAL_WORDING_FILES } from "./contentFiles"
import { PORTAL_WORDING_OPEN } from "./contentOpen"
import type { SpecItem, SpecSection } from "@/components/SpecPage/types"

/** 總覽的一行：做什麼、有多少、點了跳到哪一節 */
export type PortalOverviewLine = {
  text: string
  count: string
  to: string
}

/** 改字清單要改的列數，與標著先不要改的列數 */
const countFileRows = (sections: SpecSection[], isHold = false) =>
  sections
    .flatMap(({ items }) => items.flatMap(({ blocks }) => blocks))
    .reduce(
      (sum, block) =>
        block.type === "table" &&
        block.versions &&
        !!block.versions.isHold === isHold
          ? sum + block.rows.length
          : sum,
      0,
    )

/** 有編號的列數：題目與先定的做法都一列一條 */
const countNumberedRows = (items: SpecItem[]) =>
  items
    .flatMap(({ blocks }) => blocks)
    .reduce(
      (sum, block) =>
        block.type === "table" && block.head[0] === "#"
          ? sum + block.rows.length
          : sum,
      0,
    )

/** 三份改字清單 */
const [LOCAL_FILE, SHEET_FILE, CODE_FILE] = PORTAL_WORDING_FILES
/** 改字清單的一行 */
const toFileLine = (
  text: string,
  section: SpecSection | undefined,
): PortalOverviewLine => ({
  text,
  count: `${section ? countFileRows([section]) : 0} 列`,
  to: section?.items[0]?.no ?? "",
})
/** 等回答的一行，一個回答的人一節 */
const toAskLine = (item: SpecItem): PortalOverviewLine => ({
  text: item.title,
  count: `${countNumberedRows([item])} 題`,
  to: item.no,
})

/** 英文用字從第幾章到第幾章 */
const WORD_CHAPTERS = `第 ${PORTAL_WORDING_COMMON.no}–${PORTAL_WORDING_PAGE_SECTIONS.at(-1)?.no} 章`
/** 語言切換那一章的一行，要改的人與要測的人都有 */
const LANG_LINE: PortalOverviewLine = {
  text: "語言切換",
  count: "第 1 章",
  to: "1.1",
}

/** 開頭總覽，數字都從後面各章算出來 */
export const PORTAL_OVERVIEW = {
  title: "這次要做的事",
  lead: "代理後台的英文換成運營給的新字，介面語言從兩種改成四種。",
  /** 語言 */
  langs: {
    title: "語言，兩種改成四種",
    now: PORTAL_LANGS_NOW,
    after: PORTAL_LANGS_AFTER,
    chapter: LANG_LINE.count,
    to: LANG_LINE.to,
  },
  /** 英文用字 */
  words: {
    title: `英文用字，選單、麵包屑與 ${PORTAL_WORDING_PAGE_SECTIONS.length} 頁`,
    pairs: [
      ["Agent Report", "Agent Performance Report"],
      ["Recharge Time", "Deposit Time"],
      ["Last weed", "Last Week"],
    ],
    chapter: WORD_CHAPTERS,
    to: PORTAL_WORDING_COMMON.items[0]?.no ?? "",
  },
  /** 什麼時候能開工：做什麼 → 現在能不能做 → 等哪一題 */
  starts: {
    title: "什麼時候能開工",
    lines: [
      {
        text: "英文換字",
        when: "現在就能做，標著先不要改、要後端改、要先等的除外",
        to: PORTAL_WORDING_COMMON.items[0]?.no ?? "",
        isReady: true,
      },
      {
        text: "試算表的新分頁",
        when: "等第 8 題。還沒開好就先直接改前端的檔，清單不變",
        to: "18.3",
      },
      {
        text: "三種新語言",
        when: "等第 2、5 題：譯文誰給、要不要同一天上線",
        to: "18.1",
      },
      {
        text: "兩個列表的搜尋欄",
        when: "合成一格現在就能做，提示文字等後端的搜尋加上電話再換",
        to: "4.1",
      },
      {
        text: "角色權限裡的選單名稱",
        when: "等後端改，這裡的字是後端給的，跟選單改名一起上",
        to: "12.2",
      },
    ],
  },
  /** 誰要做什麼，一組排成一欄 */
  roles: [
    [
      {
        who: "前端",
        lines: [
          LANG_LINE,
          toFileLine("把字搬進試算表的新分頁", LOCAL_FILE),
          toFileLine("先改程式，再換字", CODE_FILE),
        ],
      },
    ],
    [
      {
        who: "後端",
        lines: [
          { text: "搜尋加上電話", count: "4.1", to: "4.1" },
          { text: "權限裡的選單名稱", count: "12.2", to: "12.2" },
        ],
      },
      {
        who: "改試算表的人",
        lines: [toFileLine("改完再同步回來", SHEET_FILE)],
      },
    ],
    [
      {
        who: "要回答問題的人",
        lines: [
          ...PORTAL_WORDING_OPEN.items.map(toAskLine),
          {
            text: "其餘先照做，有意見再說",
            count: `${countNumberedRows(PORTAL_WORDING_DECIDED.items)} 條`,
            to: PORTAL_WORDING_DECIDED.items[0]?.no ?? "",
          },
        ],
      },
    ],
    [
      {
        who: "QA",
        lines: [
          LANG_LINE,
          {
            text: "一頁一章，逐頁核對",
            count: WORD_CHAPTERS,
            to: PORTAL_WORDING_COMMON.items[0]?.no ?? "",
          },
        ],
      },
    ],
  ],
  note: `跟運營文件或參考圖不一樣時，照這份。這次改的字都附了三種譯文，是初稿，還沒有請母語的人看過；沒改到的字大多還沒有譯文。清單裡另有 ${countFileRows(PORTAL_WORDING_FILES, true)} 列標著先不要改，沒有算進來。`,
}

/** 複製全文時寫在最前面的總覽 */
export const PORTAL_OVERVIEW_COPY = [
  `# ${PORTAL_OVERVIEW.title}`,
  PORTAL_OVERVIEW.lead,
  `- ${PORTAL_OVERVIEW.langs.title}：${PORTAL_LANGS_NOW.join("、")} → ${PORTAL_LANGS_AFTER.join("、")}（${PORTAL_OVERVIEW.langs.chapter}）`,
  `- ${PORTAL_OVERVIEW.words.title}：例如 ${PORTAL_OVERVIEW.words.pairs.map((pair) => pair.join(" → ")).join("、")}（${WORD_CHAPTERS}）`,
  `- ${PORTAL_OVERVIEW.starts.title}：`,
  ...PORTAL_OVERVIEW.starts.lines.map(
    ({ text, when, to }) => `  - ${text}：${when}（見 ${to}）`,
  ),
  ...PORTAL_OVERVIEW.roles
    .flat()
    .map(
      ({ who, lines }) =>
        `- ${who}：${lines.map(({ text, count, to }) => (count === to ? `${text}（見 ${to}）` : `${text} ${count}（從 ${to} 開始）`)).join("、")}`,
    ),
  PORTAL_OVERVIEW.note,
].join("\n")
