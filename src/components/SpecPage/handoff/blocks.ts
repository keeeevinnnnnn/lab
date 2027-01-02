import { findSpecSwitchCase, SPEC_PENDING_LABEL } from "../constants"
import type { SpecBlock, SpecMark, SpecSwitch } from "../types"
import type { SpecSimpleBlock } from "./types"

/** 總覽表的記號寫成字 */
const MARK_TEXT: Record<SpecMark, string> = {
  on: "看得到",
  off: "看不到",
  unknown: "規格沒寫",
}

/** 可以撥的條件每一種組合，各撥到第幾個選項 */
const getSwitchCombos = (items: SpecSwitch[]): number[][] =>
  items.reduce<number[][]>(
    (combos, item) =>
      combos.flatMap((combo) => item.options.map((_, i) => [...combo, i])),
    [[]],
  )

/** 一句標題加幾條 */
const toList = (lead: string, items: string[]): SpecSimpleBlock[] => [
  { type: "text", text: lead },
  { type: "notes", items },
]

/**
 * 一塊內容換成一段話、幾條、一張表，分頁與可以撥的內容全部展開。
 * 用在複製給 AI 的文字（formatSpecHandoff），新積木要在這裡補上寫法
 */
export const toSpecSimple = (block: SpecBlock): SpecSimpleBlock[] => {
  if (block.type === "text" || block.type === "notes") return [block]
  if (block.type === "conditions") return toList(block.lead, block.items)
  if (block.type === "table")
    return [
      {
        ...block,
        rows: block.rows.map((row) => {
          const notes = [
            ...(row.note ? [`\n> 調整：${row.note}`] : []),
            ...(row.isPending ? [`\n> ${SPEC_PENDING_LABEL}`] : []),
          ].join("")
          const last = row.cells.length - 1
          return {
            ...row,
            cells: row.cells.map((cell, i) =>
              i === last ? cell + notes : cell,
            ),
          }
        }),
      },
    ]
  if (block.type === "compare")
    return [
      {
        type: "table",
        head: block.head,
        rows: block.rows.map(({ label, cells }) => ({
          cells: [label, ...cells.map(({ text }) => text)],
        })),
      },
    ]
  if (block.type === "plans")
    return toList(
      `**${block.tag?.tone === "ask" ? "還沒定：" : ""}${block.lead}**`,
      block.items.map(
        ({ name, text, source }) =>
          `${name}。${text}${source ? `（${source}）` : ""}`,
      ),
    )
  if (block.type === "matrix")
    return [
      {
        type: "table",
        head: block.head,
        rows: block.rows.map(({ label, cells }) => ({
          cells: [
            label,
            // 格子自己有字就用它的字，記號只在沒字時寫出來
            ...cells.map(
              ([mark, text, sub]) =>
                `${text || MARK_TEXT[mark]}${sub ? `（${sub}）` : ""}`,
            ),
          ],
        })),
      },
    ]
  if (block.type === "template")
    return [
      ...toList(block.lead, block.lines),
      ...toList(
        "變數：",
        block.vars.map(({ names, text }) => `${names.join("、")}：${text}`),
      ),
      {
        type: "text",
        text: [
          `例：${block.example}`,
          ...(block.foot ? [block.foot] : []),
        ].join("\n"),
      },
    ]
  if (block.type === "statuses")
    return [
      {
        type: "table",
        head: ["什麼情況", "看到什麼"],
        rows: block.items.map(({ when, look }) => ({ cells: [when, look] })),
      },
    ]
  if (block.type === "steps")
    return block.items.flatMap(({ label, lines, note, branches }, i) =>
      toList(`**步驟 ${i + 1}：${label}**`, [
        ...lines,
        ...(note ? [`調整：${note}`] : []),
        ...(branches
          ? [
              `這一步會停下來的情況：${branches.map((it) => it.label).join("、")}`,
            ]
          : []),
      ]),
    )
  if (block.type === "journey")
    return block.items.flatMap(({ label, stops, end }) =>
      toList(`**路線：${label}**`, [
        ...stops.map(
          ({ via, label: name, from }, i) =>
            `${i + 1}. ${via ? `按「${via}」→ ` : ""}${name}${from ? `（見 ${from}）` : ""}`,
        ),
        `${end.isDone ? "走完" : "原文寫到這裡"}：${end.text}`,
      ]),
    )
  return [
    {
      type: "notes",
      items: [
        ...block.cases.map(({ when, text }) => {
          const names = when.flatMap((value, i) =>
            value === -1
              ? []
              : `${block.items[i]?.label}＝${block.items[i]?.options[value]}`,
          )
          return `${names.join("，")} → ${text}`
        }),
        // 每一種組合都有結果就不用寫這一句
        ...(getSwitchCombos(block.items).every((combo) =>
          findSpecSwitchCase(block.cases, combo),
        )
          ? []
          : ["其餘的組合：原文沒寫"]),
      ],
    },
  ]
}
