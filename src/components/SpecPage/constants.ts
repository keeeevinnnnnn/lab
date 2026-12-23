import type { SpecChoiceBlock, SpecSection } from "./types"
import type { SyntheticEvent } from "react"

/** 文字裡的參照 [[4.3.5]] */
export const SPEC_REF_PATTERN = /\[\[([\d.]+)\]\]/
/** 章節外框的顏色有幾個，跟 theme.scss 的 --ui-chapter-bg-* 同數 */
export const SPEC_CHAPTER_HUE_COUNT = 7
/** 文案模板裡的變數 {名稱} */
export const SPEC_VAR_PATTERN = /\{([^}]+)\}/

/** 規則表一列開頭的小節編號，給參照跳過來用 */
export const getSpecRowNo = (cell: string) =>
  cell.match(/^\d+(?:\.\d+)+(?=\s)/)?.[0]

/** 點了列裡面的小元件 → 不算點了那一列 */
export const stopSpecClick = (event: SyntheticEvent) => event.stopPropagation()

/**
 * 這一頁有的小節編號：小節自己的，加上規則表每一列開頭寫的。
 * 用在參照（Rich）判斷能不能點了跳過去
 */
export const getSpecLocalRefs = (sections: SpecSection[]) => {
  const refs = new Set<string>()
  sections.forEach((section) =>
    section.items.forEach((item) => {
      if (!item.isLegacy) refs.add(item.no)
      item.blocks.forEach((block) => {
        if (block.type !== "table") return
        block.rows.forEach((row) => {
          const no = getSpecRowNo(row.cells[0] ?? "")
          if (no) refs.add(no)
        })
      })
    }),
  )
  return refs
}

/** 整頁要讀者決定的每一題，連同它所在的小節 */
export const getSpecChoices = (sections: SpecSection[]) =>
  sections.flatMap((section) =>
    section.items.flatMap((item) =>
      item.blocks
        .filter((block): block is SpecChoiceBlock => block.type === "choice")
        .map((block) => ({ item, block })),
    ),
  )

/**
 * 把每一題選了什麼整理成純文字，沒選的列成「未決定」。
 * 用在頁面最下面的「複製我的決定」
 */
export const formatSpecAnswers = (
  title: string,
  sections: SpecSection[],
  answers: Record<string, string>,
) =>
  [
    title,
    ...getSpecChoices(sections).map(({ item, block }) => {
      const picked = block.options.find(
        (option) => option.value === answers[block.id],
      )
      const name = block.title ? `${item.title} · ${block.title}` : item.title
      return `${item.no} ${name}：${picked?.label ?? "未決定"}`
    }),
  ].join("\n")
