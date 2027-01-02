import {
  getSpecDeckNames,
  SPEC_DECK_FIND_MAX,
  toSpecDeckKey,
} from "../../constants"
import type {
  SpecDeckChapter,
  SpecDeckSpot,
  SpecDeckWord,
  SpecDeckZone,
} from "../../types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 找到的一個地方，點了打開那一節 */
export type FindOption = {
  no: string
  title: string
  /** 找到的是字 */
  spot?: SpecDeckSpot
}

/** 找到的一組：同一個字，或同一章 */
export type FindGroup = {
  key: string
  word?: SpecDeckWord
  chapter?: SpecDeckChapter
  options: FindOption[]
}

/** 找字：舊字與新字都算，整個字一樣的排最前面，其次是打的字母完全一樣的 */
const searchWords = (words: SpecDeckWord[], query: string): FindGroup[] => {
  const key = toSpecDeckKey(query)
  const raw = query.trim().toLowerCase()
  /** 越小越前面 */
  const getRank = (names: string[]) => {
    if (names.some((name) => toSpecDeckKey(name) === key)) return 0
    return names.some((name) => name.toLowerCase().includes(raw)) ? 1 : 2
  }
  return words
    .map((word) => ({ word, names: getSpecDeckNames(word) }))
    .filter(({ names }) =>
      names.some((name) => toSpecDeckKey(name).includes(key)),
    )
    .sort((a, b) => getRank(a.names) - getRank(b.names))
    .map(({ word }) => ({
      key: `${word.after}-${word.nows[0]}`,
      word,
      options: word.spots.map((spot) => ({
        no: spot.no,
        title: spot.title,
        spot,
      })),
    }))
}

type SearchOptions = {
  query: string
  zones: SpecDeckZone[]
  sections: SpecSection[]
  words: SpecDeckWord[]
  /** 比對前怎麼換字：繁體簡體都找得到 */
  toText: (text: string) => string
}

/** 找一個字或一章：字 → 章名、改了什麼、節名；都沒有才往內文找 */
export const searchSpec = ({
  query,
  zones,
  sections,
  words,
  toText,
}: SearchOptions): FindGroup[] => {
  const text = toText(query.trim())
  if (!text) return []
  const chapters = zones.flatMap((zone) => zone.chapters)
  const has = (target: string) => toText(target).includes(text)
  const toGroup = (
    chapter: SpecDeckChapter,
    options: FindOption[],
  ): FindGroup[] =>
    options.length > 0 ? [{ key: chapter.no, chapter, options }] : []

  const found = [
    ...searchWords(words, query),
    ...chapters
      .flatMap((chapter) => {
        const { no, title, change, items } = chapter
        const hits = items.filter((item) => has(`${item.no} ${item.title}`))
        const isChapter =
          [no, `第${no}章`, `第 ${no} 章`].includes(text) ||
          has(`${title} ${change}`)
        return toGroup(
          chapter,
          hits.length > 0 || !isChapter ? hits : items.slice(0, 1),
        )
      })
      .slice(0, SPEC_DECK_FIND_MAX),
  ]
  if (found.length > 0 || text.length < 2) return found

  return chapters
    .flatMap((chapter) => {
      const section = sections.find(({ no }) => no === chapter.no)
      const hits = (section?.items ?? [])
        .filter(({ blocks }) => has(JSON.stringify(blocks)))
        .map(({ no }) => no)
      const options = chapter.items.filter(({ no }) => hits.includes(no))
      const isInSummary = !!section && has(section.summary)
      return toGroup(
        chapter,
        options.length > 0 || !isInSummary
          ? options
          : chapter.items.slice(0, 1),
      )
    })
    .slice(0, SPEC_DECK_FIND_MAX)
}

/** 命中的字在哪裡，切成前、中、後三段；沒有命中就沒有 */
export const splitHit = (
  text: string,
  query: string,
  toText: (text: string) => string,
) => {
  const raw = query.trim()
  const at = [
    toSpecDeckKey(text).indexOf(toSpecDeckKey(raw)),
    toText(text).indexOf(toText(raw)),
  ].find((index) => index >= 0)
  if (at === undefined || !raw) return null
  const end = at + raw.length
  return [text.slice(0, at), text.slice(at, end), text.slice(end)] as const
}
