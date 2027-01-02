import { PORTAL_BOARD_PAGES } from "../board"
import {
  getPortalCrumb,
  getPortalCrumbLocals,
  getPortalLocals,
  getPortalOthers,
  getPortalPlace,
  PORTAL_GONE,
  PORTAL_LOOK_LABELS,
  PORTAL_PHONE_PLACE,
  PORTAL_SHOTS,
} from "../constants"
import { PORTAL_WORDING_FILES } from "../contentFiles"
import { findPortalLayerSource, findPortalSources } from "../fileWords"
import { isPortalCase } from "../shotCells"
import type { PortalPair } from "../shotTypes"
import type {
  PortalWait,
  PortalWord,
  PortalWordBlock,
  PortalWordSource,
} from "../types"
import {
  getSpecRowFullKey,
  getSpecRowIdKey,
  parseSpecRef,
  SPEC_REF_ALL,
} from "@/components/SpecPage/constants"

/** 改字清單的一列：名稱、要怎麼做、哪裡不要動 */
type FileRow = {
  /** 語系檔或試算表裡的名稱，要新增、原本沒有的是空的 */
  key: string
  how: string
  keep: string
  now: string
  after: string
  /** 換的就是這一筆；新增的、用已有的都不是 */
  isInPlace: boolean
}

/** 一張表的一列要改的字 */
export type PortalHandoffWord = {
  now: string
  after: string
  locals: string[]
  place: string
  sources: PortalWordSource[]
  /** 手機版的同一欄，存的是另一筆字 */
  isOther?: boolean
  /** 整條麵包屑，一層一層改 */
  isCrumb?: boolean
  /** 什麼情況才看到 */
  when?: string
  /** 先別動：在等什麼 */
  stop?: string
}

/** 這次沒有新譯文的格子 */
const NO_LOCAL = "沒列"

/** 一格字拿掉參照與小字的記號 */
const toPlain = (text: string) =>
  text.replace(SPEC_REF_ALL, "").replace(/\{\{\w+\|([^}]+)\}\}/g, "$1")

/** 一格字拆成：主要的幾行、開頭標「不動」的、其餘小字 */
const splitCell = (cell: string) => {
  const lines = toPlain(cell).split("\n")
  const smalls = lines.flatMap((line) => line.match(/^> (.+)$/)?.[1] ?? [])
  const keep = smalls.flatMap(
    (line) => line.match(/^\*\*不動\*\*\u3000(.+)$/)?.[1] ?? [],
  )
  return {
    main: lines.filter((line) => !line.startsWith("> ")).join("，"),
    keep: keep.join("；"),
    notes: smalls
      .filter((line) => !line.startsWith("**不動**"))
      .map((line) => line.replace(/^\*\*另外\*\*\u3000/, "另外："))
      .filter(Boolean),
  }
}

/** 這一節的字不用動程式時，怎麼做 */
const WAYS: Record<string, string> = {
  "15": "換這一筆的字",
  "16.1": "檔與試算表的這一筆都改",
  "16.2": "在 old.json 新增一筆，代理後台全部換用新的，原本這一筆不動",
  "16.3": "在 old.json 新增一筆，只有這裡換用新的，原本這一筆不動",
}
/** 整節都是新增一筆的 */
const NEW_ROW_NOS = ["16.2", "16.3"]

/** 用已有的那一筆時，指到改字清單的哪一列 */
const findRef = (cell: string) => {
  const [, token] = [...cell.matchAll(SPEC_REF_ALL)][0] ?? []
  const target = token ? parseSpecRef(token) : undefined
  return target && `${target.no} ${target.row}`
}

/** 改字清單的每一列，key 是「小節編號 完整列名」；另外用「小節編號 舊字」也找得到 */
const FILE_ROWS = new Map<string, FileRow>()
/** 「小節編號 舊字」→ 那一筆的名稱、現在與改版後的字，給「用已有的」查 */
const FILE_KEYS = new Map<string, { id: string; now: string; after: string }>()

/** 「用已有的」那一筆叫什麼；現在還不是要的字時，寫明這次會一起改 */
const toReuseText = (ref: string, after: string) => {
  const target = FILE_KEYS.get(ref)
  if (!target) return ""
  const { id, now } = target
  const isLater = now !== after && target.after === after
  return isLater
    ? `名稱是 ${id}，現在是 ${now}，這次在 ${ref.split(" ")[0]} 改成 ${after}`
    : `名稱是 ${id}`
}

PORTAL_WORDING_FILES.forEach(({ items }) =>
  items.forEach(({ no, blocks }) =>
    blocks.forEach((block) => {
      if (block.type !== "table") return
      block.rows.forEach(({ cells, id }) => {
        const now = splitCell(cells[0] ?? "").main
        if (id)
          FILE_KEYS.set(`${no} ${now}`, { id, now, after: cells[1] ?? "" })
      })
    }),
  ),
)

PORTAL_WORDING_FILES.forEach(({ items }) =>
  items.forEach(({ no, blocks }) =>
    blocks.forEach((block) => {
      if (block.type !== "table") return
      const { head, rows } = block
      /** 某一欄的字，沒有這一欄就是空的 */
      const getCell = (cells: string[], name: string) =>
        cells[head.indexOf(name)] ?? ""

      rows.forEach(({ cells, id }) => {
        const first = splitCell(cells[0] ?? "")
        const doing = getCell(cells, "怎麼做")
        const how = splitCell(doing)
        const where = splitCell(getCell(cells, "換哪裡"))
        const isReuse = doing.includes("用已有的")
        const reuse = isReuse ? findRef(doing) : undefined
        const way = WAYS[no] ?? WAYS[no.split(".")[0] ?? ""]
        const text = [
          [how.main || way, reuse && toReuseText(reuse, cells[1] ?? "")]
            .filter(Boolean)
            .join("，"),
          where.main && `換在：${where.main}`,
          ...how.notes.filter((note) => !/^[（(]?$/.test(note.trim())),
          ...where.notes,
          ...first.notes,
        ]
          // 名稱另外有一欄，不再寫一次
          .filter((line) => !!line && line !== `名稱是 ${id}`)
          .join("<br>")
        const row: FileRow = {
          key: id ?? "",
          how: text,
          keep: getCell(cells, "不要動") || where.keep,
          now: first.main,
          after: cells[1] === PORTAL_GONE ? "" : (cells[1] ?? ""),
          isInPlace:
            !isReuse && !doing.includes("新增") && !NEW_ROW_NOS.includes(no),
        }
        FILE_ROWS.set(`${no} ${getSpecRowFullKey(cells)}`, row)
        if (id) FILE_ROWS.set(`${no} ${getSpecRowIdKey(cells, id)}`, row)
      })
    }),
  ),
)

/** 一個字在改字清單的那幾列 */
export const getPortalFileRows = (sources: PortalWordSource[]) =>
  sources.flatMap(
    ({ no, rowExact }) => FILE_ROWS.get(`${no} ${rowExact}`) ?? [],
  )

/** 改字清單某一節的一列 */
export const findPortalFileRow = (no: string, cells: string[], id?: string) =>
  (id && FILE_ROWS.get(`${no} ${getSpecRowIdKey(cells, id)}`)) ||
  FILE_ROWS.get(`${no} ${getSpecRowFullKey(cells)}`)

/** 在等什麼，寫成一句 */
export const toPortalStop = (wait?: PortalWait, hold?: string) =>
  wait ? `${wait.label}：${wait.text}` : hold

/** 一個字 → 表裡的幾列：拆成幾個就幾列，手機版的另一筆與底下多的一行各自一列 */
const toWords = (word: PortalWord, where: string): PortalHandoffWord[] => {
  const { after, below, phone = [], wait, hold } = word
  // 括號裡是規格表用來區分同名的補充，不是畫面上的字；補充的是哪一區時，寫進在哪裡
  const now = word.now.replace(/（.*）$/, "")
  const [, extra = ""] = word.now.match(/（(.*)）$/) ?? []
  const place = now && extra && extra !== "欄名" ? `${where}，${extra}` : where
  const stop = toPortalStop(wait, hold)

  return [
    ...after.split("\n").flatMap((name) =>
      now === name
        ? []
        : {
            now,
            after: name,
            locals: name ? getPortalLocals(name, NO_LOCAL) : [],
            place,
            stop,
            sources: findPortalSources({ ...word, now, after: name }),
          },
    ),
    ...phone.map(({ place: at = PORTAL_PHONE_PLACE, ...pair }) => ({
      now: pair.now,
      after,
      locals: getPortalLocals(after, NO_LOCAL),
      place: `${at}的同一欄`,
      sources: findPortalSources({ ...pair, after }),
      isOther: true,
    })),
    ...(below
      ? [
          {
            now: "",
            after: below,
            locals: getPortalLocals(below, NO_LOCAL),
            place: `${after} 底下多的一行`,
            sources: findPortalSources({ now: "", after: below }),
          },
        ]
      : []),
  ]
}

/** 一條麵包屑 → 表裡的幾列 */
const toCrumbs = (
  { now, after }: PortalPair,
  when?: string,
): PortalHandoffWord[] =>
  after.split("\n").map((name) => ({
    now,
    after: name,
    locals: getPortalCrumbLocals(name),
    place: when ? `麵包屑，${when}` : PORTAL_LOOK_LABELS.crumb,
    sources: name
      .split(" > ")
      // 第一層每一條都一樣，寫在最後
      .slice(1)
      .flatMap((layer) => findPortalLayerSource(layer, now.split(" > ")) ?? []),
    isCrumb: true,
  }))

/** 一節要改的字：麵包屑 → 這一節的 → 圖上畫到、列在別節的 */
export const getPortalWords = (block: PortalWordBlock, crumb?: PortalPair) => {
  const { no, words, crumbCases } = block

  return [
    ...(crumbCases
      ? crumbCases.flatMap((it) => toCrumbs(it, it.when))
      : crumb
        ? toCrumbs(crumb)
        : []),
    ...words.flatMap((word, i) =>
      word.look === "crumb"
        ? toCrumbs(word)
        : toWords(word, getPortalPlace(no, i + 1, word.look)),
    ),
    ...getPortalOthers(block).flatMap((pair) =>
      toWords(pair, getPortalPlace(no, pair)),
    ),
  ]
}

/** 第 of 個字的某一種情況，還會出現在哪裡：下拉的選項這類 */
const getCasePlaces = (no: string, of: number, now: string) =>
  (PORTAL_SHOTS[no]?.strips ?? []).flatMap(({ place, cells }) =>
    cells.some(
      (cell) =>
        typeof cell === "object" &&
        isPortalCase(cell) &&
        cell.of === of &&
        cell.now === now,
    )
      ? place
      : [],
  )

/** 格子裡的字，每一種情況一列 */
export const getPortalCases = ({
  no,
  words,
}: PortalWordBlock): PortalHandoffWord[] =>
  words.flatMap(({ after, cases = [] }, i) =>
    cases.map((item) => ({
      now: item.now,
      after: item.after,
      locals: getPortalLocals(item.after, NO_LOCAL),
      place: [after, ...getCasePlaces(no, i + 1, item.now)].join("、"),
      when: item.when,
      sources: findPortalSources(item),
    })),
  )

/** 有大圖的每一節，帶它最上面的麵包屑 */
export const PORTAL_HANDOFF_BLOCKS = new Map(
  PORTAL_BOARD_PAGES.flatMap((page) =>
    page.blocks.map(
      (block, i) =>
        [block.no, { block, crumb: getPortalCrumb(page, i) }] as const,
    ),
  ),
)

/** 語系檔的每一筆用在哪幾節、改成什麼，同一節的同一筆只算一次 */
const KEY_PLACES = new Map(
  [...PORTAL_HANDOFF_BLOCKS].flatMap(([no, { block }]) =>
    [
      ...getPortalWords(block).filter(({ isCrumb }) => !isCrumb),
      ...getPortalCases(block).filter(({ now, after }) => now !== after),
    ].flatMap(({ sources }) =>
      getPortalFileRows(sources).flatMap(({ key, after, isInPlace }) =>
        key
          ? [[`${no} ${key} ${after}`, { no, key, after, isInPlace }] as const]
          : [],
      ),
    ),
  ),
)

/** 各頁的表已經寫到的改字清單，一列一個 */
export const PORTAL_USED_ROWS = new Set(
  [...PORTAL_HANDOFF_BLOCKS.values()].flatMap(({ block, crumb }) =>
    [...getPortalWords(block, crumb), ...getPortalCases(block)].flatMap(
      ({ sources }) => getPortalFileRows(sources),
    ),
  ),
)

/** 直接換這一筆時，還用在哪幾節：新字相同的一起變，不同的各改各的 */
export const getPortalShares = (no: string, rows: FileRow[]) => {
  /** 換的就是這一筆的才會動到別節 */
  const places = rows.filter(({ isInPlace }) => isInPlace)
  const keys = places.map(({ key }) => key).filter(Boolean)
  const others = [...KEY_PLACES].filter(
    ([, it]) => it.no !== no && keys.includes(it.key),
  )
  const afters = new Set(places.map(({ after }) => after))
  const same = others.flatMap(([, it]) =>
    afters.has(it.after) && it.isInPlace ? it.no : [],
  )
  const diff = others.flatMap(([, it]) =>
    afters.has(it.after) ? [] : `${it.no} 改成 ${it.after || "拿掉"}`,
  )
  return [
    ...(same.length ? [`同一筆也用在 ${same.join("、")}，會一起變`] : []),
    ...(diff.length ? [`同一筆在 ${diff.join("、")}`] : []),
  ]
}

/** 這幾節用到改字清單的哪幾節 */
export const getPortalFileNos = (nos: string[]) =>
  new Set(
    nos.flatMap((no) => {
      const found = PORTAL_HANDOFF_BLOCKS.get(no)
      if (!found) return []
      return [
        ...getPortalWords(found.block, found.crumb),
        ...getPortalCases(found.block).filter(
          ({ now, after }) => now !== after,
        ),
      ].flatMap(({ sources }) => sources.map((source) => source.no))
    }),
  )

/** 這幾節裡，寫在改字清單某一節的是哪幾個字 */
export const getPortalFileNames = (nos: string[], fileNo: string) => {
  const names = nos.flatMap((no) => {
    const found = PORTAL_HANDOFF_BLOCKS.get(no)
    if (!found) return []
    return [
      ...getPortalWords(found.block, found.crumb),
      ...getPortalCases(found.block),
    ]
      .flatMap(({ sources }) => sources)
      .filter((source) => source.no === fileNo)
      .flatMap((source) => getPortalFileRows([source]))
      .map(({ now, after }) => now || after)
  })
  return [...new Set(names)].join("、")
}
