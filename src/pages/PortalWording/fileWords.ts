import { PORTAL_GONE, PORTAL_NONE } from "./constants"
import {
  isPortalEdit,
  isPortalMove,
  PORTAL_WORDING_FILES,
} from "./contentFiles"
import type { PortalPair } from "./shotTypes"
import type { PortalOrder, PortalWordSource, PortalWordWay } from "./types"
import {
  getSpecRowFullKey,
  getSpecRowIdKey,
  getSpecRowKey,
} from "@/components/SpecPage/constants"

/** 這兩節的字在新分頁新增一筆，原本那一筆留著 */
const NEW_ROW_ITEMS = ["16.2", "16.3"]

/** 四種改法，照動手的先後 */
const CODE_WAY: PortalWordWay = {
  order: 0,
  name: "先動程式",
  short: "先動程式",
}
const LOCAL_WAY: PortalWordWay = {
  order: 1,
  name: "試算表新分頁",
  short: "試算表新分頁",
}
const NEW_ROW_WAY: PortalWordWay = {
  order: 2,
  name: "新分頁新增，原本那筆不動",
  short: "新分頁新增，不動",
}
const SHEET_WAY: PortalWordWay = { order: 3, name: "試算表", short: "試算表" }

/** 改字清單的某一節是哪一種改法 */
const getWay = (no: string) => {
  if (no.startsWith("15")) return LOCAL_WAY
  if (no.startsWith("17")) return CODE_WAY
  return NEW_ROW_ITEMS.includes(no) ? NEW_ROW_WAY : SHEET_WAY
}

/** 「換哪裡」那一格的第一處，去掉參照與後面補充的話 */
const getFirstPlace = (where = "") =>
  (where.split("\n")[0] ?? "").replace(/\[\[.*?\]\]|，跟.*$/g, "")

/** 改字清單的每一列：現在、改版後、怎麼做，以及去哪裡改 */
const FILE_WORDS = PORTAL_WORDING_FILES.flatMap((section) =>
  section.items.flatMap(({ no, blocks }) =>
    blocks.flatMap((block) => {
      if (block.type !== "table") return []
      const { head, rows } = block
      const sheetAt = head.indexOf("試算表編號")
      const howAt = head.indexOf("怎麼做")
      const whereAt = head.indexOf("換哪裡")

      return rows.map(({ cells, id }) => {
        /** 現在的字，不含底下的小字 */
        const now = getSpecRowKey(cells[0] ?? "")
        /** 整個拿掉的，沒有新字也沒有譯文 */
        const isGone = cells[1] === PORTAL_GONE
        const how = cells[howAt]
        const rowFull = getSpecRowFullKey(cells)

        return {
          id,
          now,
          after: isGone ? "" : (cells[1] ?? ""),
          isEdit: isPortalEdit(no, how),
          /** 換成新增的或已有的那一筆，用在哪裡 */
          movedPlace: isPortalMove(how) ? getFirstPlace(cells[whereAt]) : "",
          source: {
            no,
            row: now,
            rowFull,
            rowExact: id ? getSpecRowIdKey(cells, id) : rowFull,
            way: getWay(no),
            sheet: cells[sheetAt],
            locals: isGone ? [] : cells.slice(2, 5),
          } satisfies PortalWordSource,
        }
      })
    }),
  ),
)

/**
 * 一個字在改字清單的哪幾列：同一節有好幾筆就都列，不同節的用 fileNo 指定，只要一筆的用 sheet 指定。
 * 同一節有兩列舊字一樣時，跳過去是同一個地方，只留一個
 */
export const findPortalSources = ({
  now,
  after,
  fileNo,
  sheet,
}: PortalPair) => {
  const sources = FILE_WORDS.filter(
    (word) =>
      word.now === (now || PORTAL_NONE) &&
      word.after === after &&
      (!sheet || word.source.sheet === sheet),
  ).map(({ source }) => source)
  const no = fileNo ?? sources[0]?.no

  return sources.filter(
    (source, i) =>
      source.no === no &&
      sources.findIndex((it) => it.no === no && it.row === source.row) === i,
  )
}

/** 麵包屑的一層改成 name，去哪裡改：好幾筆都改成同一個字時，取舊字就在現在這條麵包屑裡的那一筆 */
export const findPortalLayerSource = (name: string, layers: string[]) => {
  const words = FILE_WORDS.filter((word) => word.after === name)
  return (words.find((word) => layers.includes(word.now)) ?? words[0])?.source
}

/** 這幾個字裡，要等別處換好、最後才能改原本那一筆的 */
export const findPortalOrders = (pairs: PortalPair[]): PortalOrder[] =>
  FILE_WORDS.flatMap(({ id, now, after, isEdit }) => {
    if (!id || !isEdit) return []
    if (!pairs.some((pair) => pair.now === now && pair.after === after))
      return []
    const places = FILE_WORDS.flatMap((word) =>
      word.id === id && !word.isEdit && word.movedPlace ? word.movedPlace : [],
    )
    return places.length ? [{ now, after, places }] : []
  })
