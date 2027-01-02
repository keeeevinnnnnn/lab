import { getSpecIndex } from "../specIndex"
import { getSpecFileName, getSpecMeta, SPEC_ROLES } from "./constants"
import { formatSpecHandoff } from "./format"
import type { SpecScope, SpecTextSource } from "./types"

/**
 * 一份規格的每一個純文字檔：三個團隊各有整份、每一章、每一節，沒有內容的不產生。
 * site → 網站的網址，結尾帶斜線
 */
export const getSpecTextFiles = (
  { title, sections, handoff }: SpecTextSource,
  site: string,
  date: string,
) => {
  const index = getSpecIndex(sections)
  const meta = getSpecMeta(handoff, site, date)
  const scopes: SpecScope[] = [
    { kind: "all" },
    ...sections.flatMap<SpecScope>(({ no, items }) => [
      { kind: "section", no },
      ...items.map((item) => ({ kind: "item" as const, no: item.no })),
    ]),
  ]

  return SPEC_ROLES.flatMap(({ value: role }) =>
    scopes.flatMap((scope) => {
      const source = formatSpecHandoff({
        title,
        sections,
        index,
        handoff,
        role,
        scope,
        meta,
      })
      return source
        ? {
            name: `spec/${handoff.slug}/${role}/${getSpecFileName(scope)}`,
            source,
          }
        : []
    }),
  )
}
