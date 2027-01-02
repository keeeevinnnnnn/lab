import {
  getSpecIndexKey,
  parseSpecRef,
  SPEC_REF_ALL,
  toSpecPlain,
} from "../constants"
import type {
  SpecBlock,
  SpecIndex,
  SpecItem,
  SpecRefTarget,
  SpecSection,
} from "../types"
import { toSpecSimple } from "./blocks"
import { getSpecFileName, SPEC_ROLE_LEADS, SPEC_ROLES } from "./constants"
import { toSpecLines, toSpecMarkdown, toSpecTable } from "./markdown"
import type {
  SpecHandoff,
  SpecHandoffMeta,
  SpecRole,
  SpecScope,
  SpecSimpleBlock,
} from "./types"

type FormatOptions = {
  title: string
  sections: SpecSection[]
  index: SpecIndex
  handoff: SpecHandoff
  role: SpecRole
  scope: SpecScope
  meta: SpecHandoffMeta
}

/** 團隊的名稱 */
const getRoleLabel = (role: SpecRole) =>
  SPEC_ROLES.find(({ value }) => value === role)?.label ?? role

/** 範圍裡的每一節，帶它是哪一章的 */
const getScopeItems = (sections: SpecSection[], { kind, no }: SpecScope) =>
  sections.flatMap((section) =>
    section.items.flatMap((item) =>
      kind === "all" ||
      (kind === "section" && section.no === no) ||
      (kind === "item" && item.no === no)
        ? { section, item }
        : [],
    ),
  )

/** 整章要對方回答的那一節是請誰回答，例「請後端回答」→ 後端 */
const getAnswerer = (title: string) =>
  title.match(/^請(.+)回答$/)?.[1] ?? "對方"

/** 每一節給誰看：這份自己指定的 → 照那一章是什麼分 */
const getTeamMap = (sections: SpecSection[], { teams = {} }: SpecHandoff) =>
  new Map(
    sections.flatMap(({ no, tone, group, items }) =>
      items.map((item) => {
        const answerer = getAnswerer(item.title)
        const roles: SpecRole[] =
          tone === "ask"
            ? SPEC_ROLES.flatMap(({ value, label }) =>
                answerer.includes(label) ? value : [],
              )
            : [group === "後端" ? "backend" : "frontend", "qa"]
        return [item.no, teams[item.no] ?? teams[no] ?? roles] as const
      }),
    ),
  )

/** 標題後面要標明的：我們整理的、已經上線的、這一節自己的一句 */
const getItemTitle = ({
  no,
  title,
  isLegacy,
  keepNo,
  isDigest,
  copyNote,
}: SpecItem) =>
  [
    isLegacy && !keepNo ? "" : `${no} `,
    title,
    ...(isDigest ? ["〔整理，原文沒有這一節〕"] : []),
    ...(isLegacy ? ["〔第一期已上線，本期不變動〕"] : []),
    ...(copyNote ? [`〔${copyNote}〕`] : []),
  ].join("")

/** 整章要對方回答的每一節 */
const getAskItems = (sections: SpecSection[]) =>
  sections.filter(({ tone }) => tone === "ask").flatMap(({ items }) => items)

/**
 * 一段規格交給某個團隊的 AI：
 *
 * 一、只留這個團隊用得到的。
 *    給別人的題目不放，還沒定案的寫清楚等誰
 * 二、自己補齊。
 *    提到別節的，把那一節或那一列接在最後，單獨一節也讀得懂
 * 三、開頭寫範圍、日期、最新版的網址，與整份都適用的規則
 *
 * 沒有這個團隊的事就是空字串
 */
export const formatSpecHandoff = ({
  title,
  sections,
  index,
  handoff,
  role,
  scope,
  meta,
}: FormatOptions) => {
  const teams = getTeamMap(sections, handoff)
  /** 這一節有沒有這個團隊的事 */
  const isMine = (no: string) => !!teams.get(no)?.includes(role)
  const items = getScopeItems(sections, scope).filter(({ section, item }) =>
    // 要後端回答的題目另外排，見 toBackend
    role === "backend" && section.tone === "ask" ? false : isMine(item.no),
  )
  const nos = new Set(items.map(({ item }) => item.no))
  /** 這份沒有收、要接在最後的參照，key 是哪一節 */
  const pulled = new Map<string, Set<string>>()

  /** 參照換成看得懂的字：別的團隊的拿掉，不在範圍裡的記下來 */
  const toText = (text: string, isKept = true) =>
    text.replace(SPEC_REF_ALL, (_, token: string) => {
      const target: SpecRefTarget = parseSpecRef(token)
      const { no, rows, isBare } = target
      if (isBare) return no
      if (!index.names.has(no) || !isMine(no)) return ""
      if (isKept && !nos.has(no)) {
        const prev = pulled.get(no) ?? new Set<string>()
        pulled.set(no, rows.length ? new Set([...prev, ...rows]) : prev.add(""))
      }
      const names = rows.map((row) => `「${row.split(" → ")[0]}」`).join("")
      return `（見 ${no}${names}）`
    })

  /** 一塊內容裡的每一段字都換掉參照 */
  const toBlock = (
    block: SpecSimpleBlock,
    isKept?: boolean,
  ): SpecSimpleBlock => {
    if (block.type === "text")
      return { ...block, text: toText(block.text, isKept) }
    if (block.type === "notes")
      return { ...block, items: block.items.map((it) => toText(it, isKept)) }
    return {
      ...block,
      rows: block.rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) => toText(cell, isKept)),
      })),
    }
  }

  /** 幾塊內容寫成文字 */
  const toLines = (blocks: SpecBlock[], isKept?: boolean) =>
    blocks
      .flatMap(toSpecSimple)
      .map((block) => toBlock(block, isKept))
      .flatMap(toSpecLines)

  const askItems = getAskItems(sections)

  /** 這一節還沒定案的：等誰回答什麼，或哪一章定案後會改到這裡 */
  const getOpens = ({ no }: SpecItem) =>
    (index.backlinks.get(no) ?? []).map(
      ({ no: from, row = "", label, name, text }) => {
        const ask = askItems.find((item) => item.no === from)
        if (!ask) return `${label}：${name} ${text}`

        // 第一格只是名稱的，問的話在後面幾格
        const [quote] = index.quotes.get(getSpecIndexKey(from, row)) ?? []
        const rest = row === text ? (quote?.cells.slice(1) ?? []) : []
        const words = [text, ...rest]
          .map((cell) => toSpecPlain(cell).replace(/\n/g, " ／ "))
          .filter(Boolean)
        return `等${getAnswerer(ask.title)}回答：${words.join("｜")}`
      },
    )

  /** 整章是整理出來的索引：裡面指到的就是原本那一節，不用再帶一次 */
  const isDigest = (no: string) =>
    !!sections.find((section) => section.no === no.split(".")[0])?.copyNote

  /** 一節的內容 */
  const toItem = (item: SpecItem, isPulling = true): string[] => {
    const isKept = isPulling && !isDigest(item.no)
    const own = handoff.getBlocks?.(item.no, role, scope)
    const blocks = own ?? item.blocks
    // 頁面自己給內容的，還沒定案的由它自己寫
    const opens = own ? [] : getOpens(item)

    return [
      ...toLines(blocks, isKept),
      ...(opens.length
        ? [
            "",
            role === "qa" ? "### 還在問，答案可能會變" : "### 還在等回覆",
            "",
            ...opens.map((open) => `- ${open}`),
          ]
        : []),
    ]
  }

  /** 後端的事：要做的 → 要回答的 */
  const toBackend = () => {
    /** 這件事在不在範圍裡 */
    const hasScope = (at: string[]) =>
      scope.kind === "all" ||
      at.some((no) =>
        scope.kind === "item" ? no === scope.no : no.split(".")[0] === scope.no,
      )
    /** 哪幾節的畫面，寫成一行 */
    const toWhere = (at: string[]) =>
      `用在：${at.map((no) => `${index.names.get(no) ?? ""}（${no}）`).join("、")}`

    const todos = (handoff.tasks ?? []).filter(({ at }) => hasScope(at))
    const questions = askItems
      .filter(({ no }) => isMine(no))
      .flatMap(({ no, blocks }) =>
        blocks.flatMap((block) =>
          block.type === "table"
            ? block.rows.map(({ cells }) => ({ no, cells }))
            : [],
        ),
      )
      .map(({ no, cells }) => {
        const targets = [...cells.join("").matchAll(SPEC_REF_ALL)].map(
          ([, token = ""]) => parseSpecRef(token),
        )
        return { no, cells, targets, at: targets.map((target) => target.no) }
      })
      .filter(({ at, no }) => hasScope([...new Set([...at, no])]))

    return [
      ...(todos.length ? ["", "## 要做的"] : []),
      ...todos.flatMap(({ title: name, text, at, blocks = [] }, i) => [
        "",
        `### ${i + 1}. ${name}`,
        "",
        toWhere(at),
        "",
        text,
        ...toLines(blocks),
      ]),
      ...(questions.length ? ["", "## 要回答的"] : []),
      ...questions.flatMap(({ cells, targets, at }) => [
        "",
        `### 第 ${cells[0]} 題：${cells[1]?.replace(/\*\*/g, "")}`,
        "",
        ...(at.length ? [toWhere([...new Set(at)]), ""] : []),
        ...toSpecMarkdown((cells[2] ?? "").replace(SPEC_REF_ALL, "")),
        "",
        "可以選的：",
        "",
        ...toSpecMarkdown((cells[3] ?? "").replace(SPEC_REF_ALL, "")),
        // 同一節的幾列放在同一張表
        ...[...new Set(at)].flatMap((no) =>
          toQuotes({
            no,
            rows: targets.flatMap((it) => (it.no === no ? it.rows : [])),
          }),
        ),
      ]),
    ]
  }

  /** 參照指到的那幾列原文 */
  const toQuotes = ({ no, rows }: Pick<SpecRefTarget, "no" | "rows">) => {
    const quotes = rows.flatMap((row) => index.quotes.get(`${no}#${row}`) ?? [])
    const head = quotes[0]?.head
    if (!head) return []
    return [
      "",
      `${no} ${index.names.get(no)}，提到的那幾列：`,
      "",
      ...toSpecTable(
        head,
        quotes.map(({ cells }) =>
          cells.map((cell) => cell.replace(SPEC_REF_ALL, "")),
        ),
      ),
    ]
  }

  /** 一章的開頭：章名 → 摘要；只複製一節時，摘要照樣帶著 */
  const toIntro = ({ no, title: name, summary, copyNote }: SpecSection) => {
    const text = handoff.getIntro?.(no, role) ?? summary
    const lines = text ? ["", ...toSpecMarkdown(toText(text))] : []
    if (scope.kind === "item")
      return lines.length ? ["", `## 第 ${no} 章開頭寫的`, ...lines] : []
    return ["", `# ${no} ${name}${copyNote ? `〔${copyNote}〕` : ""}`, ...lines]
  }

  const body = [
    ...items.flatMap(({ section, item }, i) => [
      ...(items[i - 1]?.section === section ? [] : toIntro(section)),
      "",
      `## ${getItemTitle(item)}`,
      ...toItem(item),
    ]),
    ...(role === "backend" ? toBackend() : []),
  ]
  if (!body.length) return ""

  const tails =
    role === "backend" ? [] : (handoff.getTail?.([...nos], role, scope) ?? [])
  const tailLines = tails.flatMap(({ title: name, blocks }) => [
    "",
    `## ${name}`,
    ...toLines(blocks, false),
  ])

  /** 提到、但不在範圍裡的：指到列的只帶那幾列，指到整節的帶整節 */
  const extras = [...pulled].flatMap(([no, rows]) => {
    if (!rows.has("")) return toQuotes({ no, rows: [...rows] })
    const item = sections.flatMap((it) => it.items).find((it) => it.no === no)
    if (!item) return []
    // 裡面的小標低一階
    const lines = toItem(item, false).map((line) =>
      line.replace(/^###/, "####"),
    )
    return ["", `### ${getItemTitle(item)}`, ...lines]
  })

  const [first] = getScopeItems(sections, scope)
  const range = {
    item: `${first?.item.no} ${first?.item.title}（第 ${first?.section.no} 章 ${first?.section.title}）`,
    section: `第 ${first?.section.no} 章 ${first?.section.title}`,
    all: "整份",
  }[scope.kind]

  return [
    `# ${title}`,
    "",
    `- 給：${getRoleLabel(role)}`,
    `- 範圍：${range}`,
    `- 版本：${meta.date}，最新版在 ${meta.files}${role}/${getSpecFileName(scope)}`,
    `- 畫面：${meta.page}${scope.no ? `?at=${scope.no}` : ""}`,
    "",
    handoff.about,
    SPEC_ROLE_LEADS[role],
    "",
    "## 整份都適用",
    "",
    ...handoff.rules[role].map((rule) => `- ${rule}`),
    ...body,
    ...tailLines,
    ...(extras.length ? ["", "## 上面提到的其他節", ...extras] : []),
    "",
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
}
