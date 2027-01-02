import type { SpecSimpleBlock } from "./types"

/** 小籤、小字這幾種記號換成一般的字；粗體照 Markdown 留著 */
export const toSpecMarkdown = (text: string) =>
  text
    .replace(/\{\{\w+\|([^}]+)\}\}/g, "$1")
    .split("\n")
    .map((line) => {
      const small = line.match(/^> (.+)$/)?.[1]
      if (!small) return line.replace(/^· /, "- ")
      // 小字本來就有括號，裡面的參照改用逗號接
      return small.startsWith("（")
        ? small
        : `（${small.replace(/（(見 [^（）]+)）$/, "，$1")}）`
    })

/** 一格字：一格好幾行用 <br> 隔開 */
const toCell = (text: string) =>
  toSpecMarkdown(text)
    .join("<br>")
    .replace(/(<br>)- /g, "$1・")
    .replace(/^- /, "・")
    .replace(/\|/g, "\\|")

/** 一張 Markdown 表，整欄都空的不列 */
export const toSpecTable = (head: string[], rows: string[][]) => {
  const seen = head.map((_, i) => rows.some((cells) => (cells[i] ?? "") !== ""))
  const toRow = (cells: string[]) =>
    `| ${head.flatMap((_, i) => (seen[i] ? toCell(cells[i] ?? "") || "–" : [])).join(" | ")} |`
  return [toRow(head), toRow(head.map(() => "---")), ...rows.map(toRow)]
}

/** 一塊內容寫成 Markdown，前面空一行 */
export const toSpecLines = (block: SpecSimpleBlock): string[] => {
  if (block.type === "text")
    return [
      "",
      ...(block.tag ? [`**${block.tag.label}**`] : []),
      ...toSpecMarkdown(block.text),
    ]
  if (block.type === "notes")
    return [
      "",
      ...block.items.map((item) => `- ${toSpecMarkdown(item).join("")}`),
    ]
  return [
    "",
    ...toSpecTable(
      block.head,
      block.rows.map(({ cells }) => cells),
    ),
  ]
}
