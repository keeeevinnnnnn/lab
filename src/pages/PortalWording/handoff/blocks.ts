import {
  getPortalMore,
  PORTAL_GONE,
  PORTAL_LOCAL_LANGS,
  PORTAL_NONE,
} from "../constants"
import { PORTAL_WORDING_FILES } from "../contentFiles"
import { findPortalSources } from "../fileWords"
import type { PortalPair } from "../shotTypes"
import type { PortalWord, PortalWordBlock } from "../types"
import {
  findPortalFileRow,
  getPortalCases,
  getPortalFileRows,
  getPortalShares,
  getPortalWords,
  PORTAL_USED_ROWS,
  toPortalStop,
  type PortalHandoffWord,
} from "./words"
import type { SpecBlock } from "@/components/SpecPage/types"

/** 有內容才出現的一段：小標 → 內容 */
const toPart = (
  title: string,
  blocks: SpecBlock[],
  has: boolean,
): SpecBlock[] =>
  has ? [{ type: "text", text: `### ${title}` }, ...blocks] : []

/** 有幾句才出現的一段 */
const toNotes = (title: string, items: string[]) =>
  toPart(title, [{ type: "notes", items }], items.length > 0)

/** 一句話前面寫是哪個字：拆成兩個的兩個都寫 */
const toName = ({ now, after }: PortalWord) =>
  (after || now).split("\n").join(" 與 ")

/** 跟著目前頁籤換的那一層 */
const TAB_LAYER = "[tab name]"

/** 一條麵包屑怎麼改：層數有沒有變 → 每一層換哪一筆 */
const getCrumbHow = (
  { now, after }: PortalHandoffWord,
  rows: ReturnType<typeof getPortalFileRows>,
) => {
  const from = now.split(" > ").length
  const layers = after.split(" > ")
  if (!rows.length && from === layers.length) return ["只換第一層"]

  return [
    from === layers.length ? "" : `從 ${from} 層變 ${layers.length} 層`,
    ...layers.slice(1).flatMap((layer) => {
      if (layer === TAB_LAYER) return []
      const row = rows.find((it) => it.after === layer)
      return `${layer} 那一層：${row?.how ?? "用現有的字"}`
    }),
  ]
}

/** 前端的一張表：帶語系檔的名稱、怎麼改、哪裡不要動 */
const toFixTable = (no: string, list: PortalHandoffWord[]): SpecBlock => ({
  type: "table",
  head: [
    "在哪裡",
    "什麼情況",
    "現在",
    "改成",
    ...PORTAL_LOCAL_LANGS,
    "語系檔的名稱",
    "怎麼改",
    "不要動",
    "在等什麼",
  ],
  rows: list.map((word) => {
    const { place, when = "", now, after, locals, stop = "" } = word
    const rows = getPortalFileRows(word.sources)
    const join = (items: string[]) =>
      [...new Set(items.filter(Boolean))].join("<br>")
    return {
      cells: [
        word.isOther ? `${place}，存的是另一筆字` : place,
        when,
        now || PORTAL_NONE,
        after || PORTAL_GONE,
        ...PORTAL_LOCAL_LANGS.map((_, i) => locals[i] ?? ""),
        join(rows.map(({ key }) => key)),
        join(
          word.isCrumb
            ? getCrumbHow(word, rows)
            : [...rows.map(({ how }) => how), ...getPortalShares(no, rows)],
        ),
        join(rows.map(({ keep }) => keep)),
        stop,
      ],
    }
  }),
})

/** 只顯示一條橫線的，寫成字才不會看成空的 */
const toSeen = (text: string) => (text === "–" ? "一條橫線「–」" : text)

/** QA 的一張表：只有看得到的 */
const toSeeTable = (list: PortalHandoffWord[]): SpecBlock => ({
  type: "table",
  head: ["在哪裡", "什麼情況", "改之前", "改完要看到", ...PORTAL_LOCAL_LANGS],
  rows: list.map(({ place, when = "", now, after, locals }) => ({
    cells: [
      place,
      when,
      now || PORTAL_NONE,
      now === after ? `${after}（不變）` : toSeen(after || PORTAL_GONE),
      ...PORTAL_LOCAL_LANGS.map((_, i) => toSeen(locals[i] ?? "")),
    ],
  })),
})

/** 前端：要改的字 → 格子裡的字 → 不只換字 → 先別動 */
export const toPortalFrontend = (
  block: PortalWordBlock,
  crumb?: PortalPair,
) => {
  const words = getPortalWords(block, crumb)
  const todos = words.filter(({ stop }) => !stop)
  const stops = words.filter(({ stop }) => stop)
  const cases = getPortalCases(block).filter(({ now, after }) => now !== after)
  const mores = [
    // 改字清單第 17 章的，怎麼動已經寫在表裡
    ...block.words.flatMap((word) => {
      const more = getPortalMore(word)
      return more &&
        !word.wait &&
        !findPortalSources(word).some(({ no }) => no.startsWith("17"))
        ? `${toName(word)}：${more}`
        : []
    }),
    ...(block.mores ?? []),
  ]

  return [
    ...(block.lead ? [{ type: "text" as const, text: block.lead }] : []),
    ...toPart("要改的字", [toFixTable(block.no, todos)], todos.length > 0),
    ...toPart(
      "格子裡的字",
      [
        { type: "text", text: "沒列到的情況不變。" },
        toFixTable(block.no, cases),
      ],
      cases.length > 0,
    ),
    ...toNotes("不只換字", mores),
    ...toNotes("另外要知道", block.unseen ?? []),
    ...toNotes("維持原字，不是漏改", block.sames ?? []),
    ...toPart(
      "先別動，等到了再做",
      [
        ...(stops.length ? [toFixTable(block.no, stops)] : []),
        ...(block.waits?.length
          ? [
              {
                type: "notes" as const,
                items: block.waits.map((wait) => toPortalStop(wait) ?? ""),
              },
            ]
          : []),
      ],
      stops.length > 0 || !!block.waits?.length,
    ),
  ]
}

/** QA：該看到的字 → 每一種情況 → 版面 → 不該變的 → 裝的是什麼 → 這一版還不變的 */
export const toPortalQa = (block: PortalWordBlock, crumb?: PortalPair) => {
  const words = getPortalWords(block, crumb)
  const todos = words.filter(({ stop }) => !stop)
  const stops = words.filter(({ stop }) => stop)
  const cases = getPortalCases(block)
  /** 別處還在用同一個舊字、不跟著變的 */
  const keeps = new Set(
    [...words, ...cases].flatMap(({ sources }) =>
      getPortalFileRows(sources).flatMap(({ now, keep }) =>
        keep ? `${now} 在這些地方不變：${keep}` : [],
      ),
    ),
  )

  return [
    ...(block.lead ? [{ type: "text" as const, text: block.lead }] : []),
    ...toPart("該看到的字", [toSeeTable(todos)], todos.length > 0),
    ...toPart("格子裡的每一種情況", [toSeeTable(cases)], cases.length > 0),
    ...toNotes("版面也會變", [
      ...block.words.flatMap((word) =>
        word.more && !word.wait ? `${toName(word)}：${word.more}` : [],
      ),
      ...(block.mores ?? []),
    ]),
    ...toNotes("另外要看", block.unseen ?? []),
    ...toNotes("不該變的", [...(block.sames ?? []), ...keeps]),
    ...toNotes("格子裡裝的是什麼，數字照這個對", [
      ...(block.contents ?? []),
      ...(block.wordContents ?? []),
    ]),
    ...toNotes("這一版還不變，照舊的字驗", [
      ...stops.map(
        ({ now, after, place, stop }) =>
          `${place} ${now}：之後才${after ? `改成 ${after}` : "拿掉"}。${stop}`,
      ),
      ...(block.waits ?? []).map((wait) => toPortalStop(wait) ?? ""),
    ]),
  ]
}

/** 改字清單的一節：補上語系檔的名稱；給整份時，各頁已經寫過的不再列 */
export const toPortalFileBlocks = (
  no: string,
  isAll: boolean,
): SpecBlock[] | undefined =>
  PORTAL_WORDING_FILES.flatMap(({ items }) => items)
    .find((item) => item.no === no && !item.isBoard)
    ?.blocks.flatMap<SpecBlock>((block) => {
      if (block.type !== "table" || !block.head[0]?.startsWith("現在 "))
        return block
      const hasKey = block.head.includes("試算表編號")
      const rows = block.rows.filter(({ cells, id }) => {
        const row = findPortalFileRow(no, cells, id)
        return !isAll || !row || !PORTAL_USED_ROWS.has(row)
      })
      const rest = block.rows.length - rows.length
      return [
        ...(rest
          ? [
              {
                type: "text" as const,
                text: `這一節有 ${block.rows.length} 筆，${rows.length ? `其中 ${rest} 筆` : ""}上面各頁的表已經寫了${rows.length ? "，剩下的是：" : "。"}`,
              },
            ]
          : []),
        ...(rows.length
          ? [
              {
                ...block,
                head: [...block.head, ...(hasKey ? [] : ["語系檔的名稱"])],
                rows: rows.map((row) => ({
                  ...row,
                  cells: [...row.cells, ...(hasKey ? [] : [row.id ?? ""])],
                })),
              },
            ]
          : []),
      ]
    })
