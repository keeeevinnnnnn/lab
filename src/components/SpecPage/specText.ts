import {
  findSpecSwitchCase,
  getSpecRowLinks,
  SPEC_PENDING_LABEL,
  toSpecPlain,
} from "./constants"
import type {
  SpecBacklink,
  SpecBlock,
  SpecIndex,
  SpecItem,
  SpecMark,
  SpecSection,
  SpecSwitch,
} from "./types"

/** 總覽表的記號寫成字 */
const SPEC_MARK_TEXT: Record<SpecMark, string> = {
  on: "看得到",
  off: "看不到",
  unknown: "規格沒寫",
}

/** 可以撥的條件每一種組合，各撥到第幾個選項 */
const getSpecSwitchCombos = (items: SpecSwitch[]): number[][] =>
  items.reduce<number[][]>(
    (combos, item) =>
      combos.flatMap((combo) => item.options.map((_, i) => [...combo, i])),
    [[]],
  )

/** 表格的一列寫成一行，小字放進括號，其餘的換行改成斜線 */
const toSpecLine = (cells: string[]) =>
  cells.map((cell) => toSpecPlain(cell).replace(/\n/g, " ／ ")).join("｜")

/**
 * 一個小節還沒定案的事寫成純文字：
 * getRow → 規則表某一列的，接在那一列後面，只寫出處
 * rest → 沒有指到哪一列的，寫在小節標題下，連問的話一起寫
 */
const getSpecMarks = (item: SpecItem, index: SpecIndex) => {
  /** 某一列指回來的每一句 */
  const getLinks = (cells: string[]) => getSpecRowLinks(index, item.no, cells)
  /** 已經接在某一列後面的 */
  const placed = new Set<SpecBacklink>(
    item.blocks.flatMap((block) =>
      block.type === "table"
        ? block.rows.flatMap((row) => getLinks(row.cells))
        : [],
    ),
  )

  return {
    getRow: (cells: string[]) =>
      getLinks(cells)
        .map((link) => `〔${link.label}：見 ${link.name}〕`)
        .join(""),
    rest: (index.backlinks.get(item.no) ?? [])
      .filter((link) => !placed.has(link))
      .map((link) => `〔${link.label}：${link.text}（見 ${link.name}）〕`),
  }
}

/**
 * 一塊內容寫成純文字，分頁與可以撥的內容全部展開。
 * getMark → 規則表某一列還沒定案時，接在那一列後面的字
 */
const formatSpecBlock = (
  block: SpecBlock,
  getMark: (cells: string[]) => string,
): string[] => {
  if (block.type === "text")
    return [block.tag ? `【${block.tag.label}】${block.text}` : block.text]
  if (block.type === "notes") return block.items.map((item) => `- ${item}`)
  if (block.type === "conditions")
    return [block.lead, ...block.items.map((item, i) => `${i + 1}. ${item}`)]
  if (block.type === "table")
    return [
      toSpecLine(block.head),
      ...block.rows.map(
        (row) =>
          toSpecLine(row.cells) +
          (row.note ? `（調整：${row.note}）` : "") +
          (row.isPending ? `〔${SPEC_PENDING_LABEL}〕` : "") +
          getMark(row.cells),
      ),
    ]
  if (block.type === "compare")
    return [
      toSpecLine(block.head),
      ...block.rows.map((row) =>
        toSpecLine([row.label, ...row.cells.map((cell) => cell.text)]),
      ),
    ]
  if (block.type === "plans")
    return [
      `${block.tag ? `【${block.tag.label}】` : ""}${block.lead}`,
      ...block.items.map(
        (item) =>
          `- ${item.name}。${item.text}${item.source ? `（${item.source}）` : ""}`,
      ),
    ]
  if (block.type === "matrix")
    return [
      toSpecLine(block.head),
      ...block.rows.map((row) =>
        toSpecLine([
          row.label,
          ...row.cells.map(
            ([mark, text, sub]) =>
              // 格子自己有字就用它的字，記號只在沒字時寫出來
              `${text || SPEC_MARK_TEXT[mark]}${sub ? `（${sub}）` : ""}`,
          ),
        ]),
      ),
    ]
  if (block.type === "template")
    return [
      block.lead,
      ...block.lines,
      ...block.vars.map((item) => `${item.names.join("、")}：${item.text}`),
      `例：${block.example}`,
      ...(block.foot ? [block.foot] : []),
    ]
  if (block.type === "statuses")
    return block.items.map((item) => `${item.when}：${item.look}`)
  if (block.type === "steps")
    return block.items.flatMap((step, i) => [
      `步驟 ${i + 1}：${step.label}`,
      ...step.lines.map((line) => `  ${line}`),
      ...(step.branches
        ? [
            `  這一步會停下來的情況：${step.branches.map((branch) => branch.label).join("、")}`,
          ]
        : []),
    ])
  if (block.type === "journey")
    return block.items.flatMap((journey) => [
      `路線：${journey.label}`,
      ...journey.stops.map(
        (stop, i) =>
          `  ${i + 1}. ${stop.via ? `按「${stop.via}」→ ` : ""}${stop.label}${stop.from ? `（見 ${stop.from}）` : ""}`,
      ),
      `  ${journey.end.isDone ? "走完" : "原文寫到這裡"}：${journey.end.text}`,
    ])
  if (block.type === "switches")
    return [
      ...block.cases.map((item) => {
        const when = item.when.flatMap((value, i) =>
          value === -1
            ? []
            : `${block.items[i]?.label}＝${block.items[i]?.options[value]}`,
        )
        return `${when.join("，")} → ${item.text}`
      }),
      // 每一種組合都有結果就不用寫這一句
      ...(getSpecSwitchCombos(block.items).every((combo) =>
        findSpecSwitchCase(block.cases, combo),
      )
        ? []
        : ["其餘的組合：原文沒寫"]),
    ]
  return [
    ...(block.title ? [block.title] : []),
    ...block.options.map(
      (option) => `- ${option.label}${option.text ? `：${option.text}` : ""}`,
    ),
  ]
}

/**
 * 整份規格寫成純文字：每一步、每一條路、每一種條件組合都展開。
 * 用在導覽的「複製全文」，給要把規格交給 AI 讀的人。
 * 我們整理的小節，標題後面標明不是原文。
 * 還沒定案的小節與列，標明問題寫在哪裡。
 * intro → 開頭總覽的純文字，接在標題後面
 */
export const formatSpecText = (
  title: string,
  sections: SpecSection[],
  index: SpecIndex,
  intro?: string,
) =>
  [
    `${title}（規格書全文，步驟與條件組合全部展開）`,
    // 整份都定案就不用寫這一句
    ...(index.backlinks.size
      ? [
          "結尾帶〔〕並寫著「見 某節」的列或小節還沒有定案，要先看它指到的地方，不要直接拿來寫測試或開工。",
        ]
      : []),
    ...(intro ? ["", intro] : []),
    ...sections.flatMap((section) => [
      "",
      `# ${section.no} ${section.title}${section.tone === "ask" ? "〔整章待產品確認〕" : ""}`,
      ...(section.copyNote ? [`〔${section.copyNote}〕`] : []),
      ...(section.summary ? [section.summary] : []),
      ...section.items.flatMap((item) => {
        const marks = getSpecMarks(item, index)

        return [
          "",
          `## ${item.isLegacy && !item.keepNo ? "" : `${item.no} `}${item.title}${item.isDigest ? "〔整理，原文沒有這一節〕" : ""}${item.isLegacy ? "〔第一期已上線，本期不變動〕" : ""}`,
          ...(item.copyNote ? [`〔${item.copyNote}〕`] : []),
          ...marks.rest,
          ...item.blocks.flatMap((block) =>
            formatSpecBlock(block, marks.getRow),
          ),
        ]
      }),
    ]),
  ]
    .map(toSpecPlain)
    .join("\n")
