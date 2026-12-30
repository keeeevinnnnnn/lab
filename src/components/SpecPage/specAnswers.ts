import { getSpecChoices } from "./constants"
import type { SpecSection } from "./types"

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
