import {
  PORTAL_GONE,
  PORTAL_NONE,
  PORTAL_WORDING_PAGE_SECTIONS,
} from "./constants"
import { PORTAL_WORDING_COMMON } from "./contentCommon"
import type {
  SpecDeckSpot,
  SpecDeckWord,
  SpecDeckWords,
} from "@/components/SpecDeck/types"
import type { SpecItem } from "@/components/SpecPage/types"

/** 電腦版的圖上看不到的，寫在這裡 */
const OFF_PLACE = /^(手機版|匯出檔)/

/** 一列的說明 → 只留在畫面的哪裡 */
const toPlace = (text: string) => {
  const [place = ""] = text.replace(/\[\[.*?\]\]|\*\*/g, "").split(/[。〔\n]/)
  return place.replace("的同一欄，存的是另一筆字", "")
}

/** 一節裡每一個要換的字 */
const getSpots = ({ no, title, blocks }: SpecItem): SpecDeckSpot[] =>
  blocks.flatMap((block) => {
    if (block.type !== "table") return []
    const nowIndex = block.head.indexOf("現在")
    const afterIndex = block.head.indexOf("改版後")
    if (nowIndex < 0 || afterIndex < 0) return []
    return block.rows.flatMap(({ cells }) => {
      const now = (cells[nowIndex] ?? "").replace(PORTAL_NONE, "")
      const after = (cells[afterIndex] ?? "").replace(PORTAL_GONE, "")
      if (now === after) return []
      // 各種情況的表在第一欄寫哪一種情況，其餘的寫在最後一欄
      const place = toPlace(cells.at(nowIndex > 0 ? 0 : -1) ?? "")
      return { no, title, now, after, place, off: OFF_PLACE.exec(place)?.[0] }
    })
  })

/** 同一節同一個舊字併成一個，寫在一起的位置不重複 */
const addSpot = (spots: SpecDeckSpot[], spot: SpecDeckSpot) => {
  const same = spots.find(
    ({ no, now, off }) =>
      no === spot.no && now === spot.now && off === spot.off,
  )
  if (!same) return [...spots, spot]
  const places = `${same.place}、${spot.place}`.split("、").filter(Boolean)
  const place = [...new Set(places)].join("、")
  return spots.map((it) => (it === same ? { ...same, place } : it))
}

/** 同一個新字併成一組，列出舊的叫什麼、在哪幾節 */
const groupSpots = (spots: SpecDeckSpot[]) => {
  const words = new Map<string, SpecDeckWord>()
  spots.forEach((spot) => {
    const key = spot.after || `${PORTAL_GONE} ${spot.now}`
    const word = words.get(key) ?? { after: spot.after, nows: [], spots: [] }
    const nows = spot.now ? [...new Set([...word.nows, spot.now])] : word.nows
    words.set(key, { ...word, nows, spots: addSpot(word.spots, spot) })
  })
  return [...words.values()]
}

/** 那個字在打開後那一頁的哪裡：圖上的字 → 整列的麵包屑 → 一欄拆成兩欄時旁邊沒有舊字的 */
const findSpots: SpecDeckWords["findSpots"] = (stage, spot) => {
  if (spot.off) return []
  const now = spot.now.replace(/（.*?）/g, "")
  const [after = ""] = spot.after.split("\n")
  /** 看得到、字又對得上的 */
  const find = (selector: string, isHit: (text: string) => boolean) =>
    [...stage.querySelectorAll<HTMLElement>(selector)].filter(
      (el) =>
        el.checkVisibility({ visibilityProperty: true }) &&
        isHit(el.textContent ?? ""),
    )
  /** 舊字與新字都在 */
  const isBoth = (text: string) =>
    (!now || text.includes(now)) && text.includes(after || "拿掉")
  const words = ".board-pair, .detail-word"

  return (
    [
      find(words, isBoth),
      find("[data-row]", isBoth),
      find(words, (text) => text === after),
    ].find((found) => found.length > 0) ?? []
  )
}

/** 可以找的字，跟規格內容讀同一批表 */
export const PORTAL_FIND: SpecDeckWords = {
  list: groupSpots(
    [PORTAL_WORDING_COMMON, ...PORTAL_WORDING_PAGE_SECTIONS].flatMap(
      ({ items }) => items.flatMap(getSpots),
    ),
  ),
  findSpots,
}
