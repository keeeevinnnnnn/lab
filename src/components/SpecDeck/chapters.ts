import type {
  SpecDeckBrief,
  SpecDeckPage,
  SpecDeckShot,
  SpecDeckZone,
} from "./types"
import {
  getSpecBlockScenes,
  getSpecChapterScene,
} from "@/components/SpecPage/constants"
import type { SpecBlock, SpecSection } from "@/components/SpecPage/types"

/** 大畫面最多放內容的幾列 */
const ROW_MAX = 9
/** 一章最多挑幾張縮圖、幾張示意畫面 */
const SHOT_MAX = { board: 2, scene: 5 }
/** 沒有寫分類的章歸到哪一類 */
const ZONE_FALLBACK = { ask: "要回覆的", other: "總覽" }

/** 名稱拿掉括號裡的補充 */
export const getSpecDeckName = (title: string) =>
  title.replace(/（.*?）/g, "").trim() || title

/** 規格文字的第一行，粗體、小籤、參照的記號拿掉只留字 */
const toPlainLine = (text: string) => {
  const [line = ""] = text
    .replace(/\*\*|\{\{\w+\||\}\}/g, "")
    .replace(
      /\[\[=?([^\]|#]*)[^\]|]*\|?([^\]]*)\]\]/g,
      (_, no: string, name: string) => name || no,
    )
    .replace(/^[·>] /, "")
    .split("\n")
  return line.trim()
}

/** 整份內容排成一條，一節一頁：沒有自己編號的舊規則跟在前一節後面，整章只有它的才自己一頁 */
export const getSpecDeckPages = (sections: SpecSection[]) =>
  sections.flatMap((section) =>
    section.items.reduce<SpecDeckPage[]>((pages, item) => {
      const last = pages[pages.length - 1]
      if (last && item.isLegacy && !item.keepNo)
        return [...pages.slice(0, -1), { ...last, more: [...last.more, item] }]
      return [...pages, { section, item, more: [] }]
    }, []),
  )

/**
 * 打開這一頁時先放哪張示意畫面：這一節自己連到的，有這一章的起始畫面就用它。
 * 這一節沒有連到畫面 → 沿用這一章的；自己有大圖的不放
 */
export const getSpecDeckStartScene = (
  { section, item }: SpecDeckPage,
  hasThumb: boolean,
  defaultScene?: string,
) => {
  const own = item.blocks.flatMap(getSpecBlockScenes)
  const main = getSpecChapterScene(section, defaultScene)?.scene
  if (own.length > 0) return main && own.includes(main) ? main : own[0]
  return hasThumb ? undefined : main
}

/** 一塊內容的每一列字 */
const getBlockRows = (block: SpecBlock): string[][] => {
  switch (block.type) {
    case "table":
      return block.rows.map(({ cells }) => cells.slice(0, 2))
    case "matrix":
      return block.rows.map(({ label, cells }) => [label, cells[0]?.[1] ?? ""])
    case "compare":
      return block.rows.map(({ label, cells }) => [label, cells[0]?.text ?? ""])
    case "steps":
      return block.items.map(({ label, lines }) => [label, lines[0] ?? ""])
    case "plans":
      return block.items.map(({ name, text }) => [name, text])
    case "statuses":
      return block.items.map(({ when, look }) => [when, look])
    case "notes":
    case "conditions":
      return block.items.map((text) => [text])
    case "template":
      return block.lines.map((text) => [text])
    case "text":
      return block.text.split("\n").map((text) => [text])
    default:
      return block.items.map(({ label }) => [label])
  }
}

/** 一章內容的前幾列 */
const getRows = ({ items }: SpecSection) =>
  items
    .flatMap(({ blocks }) => blocks.flatMap(getBlockRows))
    .map((row) => row.map(toPlainLine).filter(Boolean))
    .filter((row) => row.length > 0 && row[0] !== "#")
    .slice(0, ROW_MAX)

/** 一塊內容裡每一題的題號，沒有題號的是空字串 */
const getAskNos = (block: SpecBlock) => {
  if (block.type === "table")
    return block.rows.map(({ cells }) => toPlainLine(cells[0] ?? ""))
  if (block.type === "matrix" || block.type === "compare")
    return block.rows.map(({ label }) => toPlainLine(label))
  return []
}

/** 整章要回答的有幾題，有題號時只算有題號的；其他章是 0 */
const countAsks = ({ tone, items }: SpecSection) => {
  if (tone !== "ask") return 0
  const all = items.flatMap(({ blocks }) => blocks.flatMap(getAskNos))
  const numbered = all.filter((no) => /^Q?\d+(?![.\d])/.test(no))
  return numbered.length || all.length
}

/** 一章放哪幾張：有縮圖的放前幾節；其餘是這一章的起始畫面，加上每一節的前兩張 */
const getShots = (
  section: SpecSection,
  hasThumb: (no: string) => boolean,
  defaultScene?: string,
): SpecDeckShot[] => {
  const boards = section.items.filter(({ no }) => hasThumb(no))
  if (boards.length > 0)
    return boards.slice(0, SHOT_MAX.board).map(({ no }) => ({ board: no }))

  const start = getSpecChapterScene(section, defaultScene)?.scene
  const scenes = section.items.flatMap(({ blocks }) =>
    blocks.flatMap(getSpecBlockScenes).slice(0, 2),
  )
  return [...new Set(start ? [start, ...scenes] : scenes)]
    .slice(0, SHOT_MAX.scene)
    .map((scene) => ({ scene }))
}

/** 照每一章的 group 分類，連著同一類的收成一組 */
const getGroupZones = (sections: SpecSection[]) =>
  sections.reduce<{ title: string; chapters: string[] }[]>(
    (zones, { no, group, tone }) => {
      const title = group ?? ZONE_FALLBACK[tone ?? "other"]
      const last = zones[zones.length - 1]
      if (last?.title === title)
        return [
          ...zones.slice(0, -1),
          { title, chapters: [...last.chapters, no] },
        ]
      return [...zones, { title, chapters: [no] }]
    },
    [],
  )

/** 這一章在等誰，同一個人只寫一次；沒有在等就沒有 */
const getStop = (no: string, { holds = [] }: SpecDeckBrief) => {
  const who = holds
    .filter(({ chapters }) => chapters.includes(no))
    .flatMap((hold) => hold.who.split("、"))
  return who.length > 0 ? `等${[...new Set(who)].join("、")}` : undefined
}

type SpecDeckZoneOptions = {
  sections: SpecSection[]
  brief: SpecDeckBrief
  /** 哪幾節有縮圖 */
  hasThumb: (no: string) => boolean
  defaultScene?: string
}

/** 規格內容 → 首頁的分類與章節 */
export const getSpecDeckZones = ({
  sections,
  brief,
  hasThumb,
  defaultScene,
}: SpecDeckZoneOptions): SpecDeckZone[] => {
  const pages = getSpecDeckPages(sections)

  return (brief.zones ?? getGroupZones(sections)).map(
    ({ title, chapters }) => ({
      title,
      chapters: chapters.flatMap((no) => {
        const section = sections.find((it) => it.no === no)
        if (!section) return []
        const asks = countAsks(section)
        return {
          no,
          title: getSpecDeckName(section.title),
          change: brief.changes?.[no] ?? section.change,
          items: pages
            .filter((page) => page.section === section)
            .map(({ item }) => ({
              no: item.no,
              title: getSpecDeckName(item.title),
            })),
          stop: asks > 0 ? undefined : getStop(no, brief),
          asks,
          shots: getShots(section, hasThumb, defaultScene),
          rows: getRows(section),
        }
      }),
    }),
  )
}
