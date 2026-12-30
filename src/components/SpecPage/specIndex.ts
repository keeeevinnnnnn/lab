import {
  getSpecIndexKey,
  getSpecRowKey,
  getSpecRowNo,
  isSpecIndexCell,
  parseSpecRef,
  SPEC_REF_ALL,
  toSpecPlain,
} from "./constants"
import type { SpecBacklink, SpecIndex, SpecQuote, SpecSection } from "./types"

/** 整章要對方回覆的章，指回各節時標籤上的字 */
const SPEC_ASK_LABEL = "待確認"
/** 整格只有題號的寫法，例「Q3」 */
const SPEC_ASK_NO_PATTERN = /^Q\d+$/

/**
 * 整份內容算一次索引，讀本外殼用：
 *
 * 一、每一列的原文。
 *    參照原地展開時照樣帶出來，不另外抄一份
 * 二、別章指回來的句子。
 *    整章要對方回覆的章提到哪一節、哪一列，就在那裡標一句，問的話照出處的原文。
 *    寫了 backlink 的章照它列的小節標
 *
 * 參照寫的是規則表某一列開頭的編號時，算在那一列上
 */
export const getSpecIndex = (sections: SpecSection[]): SpecIndex => {
  const quotes = new Map<string, SpecQuote>()
  const backlinks = new Map<string, SpecBacklink[]>()
  /** 規則表某一列開頭的編號 → 它在哪一節、叫什麼 */
  const rowOwners = new Map<string, { no: string; row: string }>()

  sections.forEach((section) =>
    section.items.forEach((item) =>
      item.blocks.forEach((block) => {
        if (block.type !== "table") return
        block.rows.forEach((row) => {
          const first = row.cells[0] ?? ""
          const key = getSpecRowKey(first)
          quotes.set(getSpecIndexKey(item.no, key), {
            no: item.no,
            title: item.title,
            head: block.head,
            cells: row.cells,
          })
          const rowNo = getSpecRowNo(first)
          if (rowNo) rowOwners.set(rowNo, { no: item.no, row: key })
        })
      }),
    ),
  )

  /** 記一句：from 這段字裡提到的每一節、每一列都標上，同一章自己的不標 */
  const add = (from: string, link: SpecBacklink, own: Set<string>) =>
    (from.match(SPEC_REF_ALL) ?? []).forEach((ref) => {
      const target = parseSpecRef(ref.slice(2, -2))
      const owner = rowOwners.get(target.no)
      const no = owner?.no ?? target.no
      const row = owner?.row ?? target.row
      if (own.has(no)) return
      // 那一節本身一定標，指到列的那一列再標一次
      new Set([no, getSpecIndexKey(no, row)]).forEach((key) => {
        const list = backlinks.get(key) ?? []
        const isRepeat = list.some(
          (it) => it.no === link.no && it.row === link.row,
        )
        if (!isRepeat) backlinks.set(key, [...list, link])
      })
    })

  sections.forEach((section) => {
    // 寫明會動到哪幾節的章：那幾節各標一句，出處是這一章的開頭
    const first = section.items[0]
    if (section.backlink && first) {
      const { label, to } = section.backlink
      const name = `第 ${section.no} 章`
      const link = { label, no: first.no, name, text: section.title }
      to.forEach((no) =>
        backlinks.set(no, [...(backlinks.get(no) ?? []), link]),
      )
    }
    if (!section.tone) return
    const label = SPEC_ASK_LABEL
    const own = new Set(section.items.map((item) => item.no))
    section.items.forEach((item) =>
      item.blocks.forEach((block) => {
        if (block.type !== "table") {
          const link = { label, no: item.no, name: item.no, text: item.title }
          return add(JSON.stringify(block), link, own)
        }
        block.rows.forEach((row) => {
          const first = getSpecRowKey(row.cells[0] ?? "")
          const isIndex = isSpecIndexCell(first)
          const link = {
            label,
            no: item.no,
            row: first,
            name: isIndex
              ? `${item.no} 第 ${first} 條`
              : `${item.no}「${first}」`,
            // 第一格只是編號（3、Q3）→ 問的話在第二格
            text:
              isIndex || SPEC_ASK_NO_PATTERN.test(first)
                ? toSpecPlain(row.cells[1] ?? "")
                : first,
          }
          add(row.cells.join("\n"), link, own)
        })
      }),
    )
  })

  return { quotes, backlinks }
}
