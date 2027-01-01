import {
  getSpecIndexKey,
  getSpecRowFullKey,
  getSpecRowIdKey,
  getSpecRowKey,
  getSpecRowNo,
  isSpecIndexCell,
  parseSpecRef,
  SPEC_REF_ALL,
  toSpecPlain,
} from "./constants"
import type {
  SpecBacklink,
  SpecIndex,
  SpecQuote,
  SpecRefTarget,
  SpecSection,
} from "./types"

/** 整章要對方回覆的章，指回各節時標籤上的字 */
const SPEC_ASK_LABEL = "待確認"
/** 整格只有題號的寫法，例「Q3」 */
const SPEC_ASK_NO_PATTERN = /^Q\d+$/

/** 只有序號的一列怎麼稱呼：欄名寫著問題的是一題，其餘是一條 */
const getSpecOrdinal = (first: string, head: string[]) => {
  const unit = head.some((name) => name.includes("問題")) ? "題" : "條"
  return `第 ${first} ${unit}`
}

/**
 * 整份內容算一次索引，讀本外殼用：
 *
 * 一、每一列的原文。
 *    參照原地打開時照樣帶出來，不另外抄一份；同名的幾列放在一起
 * 二、每一節、每一題怎麼稱呼。
 *    編號跟章號一樣的小節，用章的名稱
 * 三、別章指回來的句子。
 *    整章要對方回覆的章提到哪一節、哪一列，就在那裡標一句，問的話照出處的原文。
 *    寫了 backlink 的章照它列的小節標
 *
 * 參照寫的是規則表某一列開頭的編號時，算在那一列上
 */
export const getSpecIndex = (sections: SpecSection[]): SpecIndex => {
  const quotes = new Map<string, SpecQuote[]>()
  const names = new Map<string, string>()
  const backlinks = new Map<string, SpecBacklink[]>()
  const rowOwners: SpecIndex["rowOwners"] = new Map()
  /** 每一個小節的編號 */
  const itemNos = new Set(
    sections.flatMap((section) => section.items.map((item) => item.no)),
  )

  sections.forEach((section) => {
    section.items.forEach((item) => {
      names.set(item.no, item.title)
      item.blocks.forEach((block) => {
        if (block.type !== "table") return
        const { head, versions } = block
        block.rows.forEach(({ cells, isPending, id }) => {
          const first = getSpecRowKey(cells[0] ?? "")
          const quote = { head, cells, versions, isPending }
          // 用列名找得到，同名的要分開時用列名加新字、再加代號也找得到
          const keys = [first, getSpecRowFullKey(cells)]
          if (id) keys.push(getSpecRowIdKey(cells, id))
          new Set(keys).forEach((row) => {
            const key = getSpecIndexKey(item.no, row)
            quotes.set(key, [...(quotes.get(key) ?? []), quote])
          })
          if (isSpecIndexCell(first)) {
            const key = getSpecIndexKey(item.no, first)
            names.set(key, getSpecOrdinal(first, head))
          }
          const rowNo = getSpecRowNo(first)
          // 總覽表的列名常常就是別的小節的編號，那個編號指的是小節
          if (!rowNo || itemNos.has(rowNo)) return
          const [title = ""] = first.slice(rowNo.length).trim().split("\n")
          // 同一個編號拆成好幾列的，全部算在一起
          const same = rowOwners.get(rowNo)
          names.set(rowNo, same ? `${names.get(rowNo)}、${title}` : title)
          rowOwners.set(rowNo, {
            no: item.no,
            rows: [...(same?.rows ?? []), first],
          })
        })
      })
    })
    names.set(section.no, section.title)
  })

  /** 記一句：from 這段字裡提到的每一節、每一列都標上，同一章自己的不標 */
  const add = (from: string, link: SpecBacklink, own: Set<string>) =>
    (from.match(SPEC_REF_ALL) ?? []).forEach((ref) => {
      const { no, rows } = findSpecTarget(
        rowOwners,
        parseSpecRef(ref.slice(2, -2)),
      )
      if (own.has(no)) return
      // 那一節本身一定標，指到列的每一列再標一次
      const keys = [no, ...rows.map((row) => getSpecIndexKey(no, row))]
      new Set(keys).forEach((key) => {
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
              ? `${item.no} ${getSpecOrdinal(first, block.head)}`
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

  return { quotes, names, rowOwners, backlinks }
}

/** 參照寫的是規則表某一列開頭的編號 → 換成那一列，其餘照舊 */
export const findSpecTarget = (
  rowOwners: SpecIndex["rowOwners"],
  target: SpecRefTarget,
): SpecRefTarget => {
  const owner = target.row ? undefined : rowOwners.get(target.no)
  if (!owner) return target
  return { ...target, ...owner, row: owner.rows[0] }
}
