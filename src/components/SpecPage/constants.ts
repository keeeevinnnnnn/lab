import type {
  SpecBacklink,
  SpecBlock,
  SpecChoiceBlock,
  SpecIndex,
  SpecLang,
  SpecLayer,
  SpecNavPart,
  SpecRefTarget,
  SpecSource,
  SpecSection,
  SpecSwitchCase,
  SpecTheme,
  SpecVersions,
} from "./types"
import type { MouseEvent, SyntheticEvent } from "react"

/** 文字裡的參照 [[4.3.5]]，列名可以帶一對中括號 */
export const SPEC_REF_PATTERN =
  /\[\[(=?[\d.]+(?:#(?:\[[^\]]+\]|[^\]|])+)?(?:\|[^\]]+)?)\]\]/

/** 同一個記號，整段文字一次找完用 */
export const SPEC_REF_ALL = new RegExp(SPEC_REF_PATTERN.source, "g")

/**
 * 拆開參照記號裡的字。
 * 3.7 → 整節
 * 3.7#列名 → 那一節規則表的某一列，同名的幾列一起算
 * 3.7#列名 → 新字 → 同名的幾列裡，新字是這個的那一列
 * 3.7#列名#列名 → 同一節的好幾列
 * 3.7#列名|短稱 → 同上，畫面上用短稱
 * =3.1 → 只顯示編號
 */
export const parseSpecRef = (token: string): SpecRefTarget => {
  const isBare = token.startsWith("=")
  const [target = "", label] = (isBare ? token.slice(1) : token).split("|")
  const [no = "", ...rows] = target.split("#")
  return { no, row: rows[0], rows, label, isBare }
}

/** 小節編號與列名 → 參照的目標，不是從文字裡的記號來的用 */
export const toSpecTarget = (no: string, row?: string): SpecRefTarget => ({
  no,
  row,
  rows: row ? [row] : [],
  isBare: false,
})

/** 參照在畫面上的字 */
export const getSpecRefText = (target: SpecRefTarget) => {
  const { no, row, rows, label, isBare } = target
  if (isBare) return no
  if (!row) return `見 ${no}`
  // 好幾列的每一列都寫出來，純文字版才找得到
  if (rows.length > 1)
    return `見 ${no}${rows.map((it) => `「${it}」`).join("")}`
  return `見 ${no} ${label ?? `「${row}」`}`
}

/** 連結上的名字最多幾個字，超過就截斷：指到列的、指到整節的 */
const SPEC_LINK_MAX = { row: 9, item: 12 }

/** 截到最多幾個字，英文兩個字母算一個字 */
const cutSpecName = (name: string, max: number) => {
  /** 到每個字為止的寬度 */
  let width = 0
  const end = [...name].findIndex((char) => {
    width += char > "\u2e7f" ? 1 : 0.5
    return width > max
  })
  return end < 0 ? name : `${[...name].slice(0, end).join("").trimEnd()}…`
}

/**
 * 連結上編號後面的名字，太長就截斷。
 * 指到列的 → 短稱，其次「第 6 題」，其次列名
 * 指到整節的 → 那一節或那一章的名稱
 */
export const getSpecLinkName = (
  { no, row, label }: SpecRefTarget,
  index: SpecIndex | undefined,
) => {
  const name =
    label ??
    index?.names.get(getSpecIndexKey(no, row)) ??
    row?.split(SPEC_ROW_EXACT)[0] ??
    ""
  return cutSpecName(name, row ? SPEC_LINK_MAX.row : SPEC_LINK_MAX.item)
}

/** 一段字開頭的標點：跟前面的參照黏在一起，不讓標點自己掉到下一行 */
export const getSpecHeadPunct = (text: string | undefined) =>
  text?.match(/^[。，；、：）」！？]+/)?.[0] ?? ""

/** 兩行排法從第幾欄開始疊，不用這種排法就是 -1；第一欄只是序號就從第二欄起 */
export const getSpecStackAt = (stack: boolean | undefined, firstCell = "") => {
  if (!stack) return -1
  return isSpecIndexCell(firstCell) ? 1 : 0
}

/**
 * 新舊對照表的一欄是哪一種，其餘的欄沒有：
 * now → 現在
 * after → 改版後
 * hold → 改版後，但先不要改
 * local → 改版後的譯文
 */
export const getSpecVersion = (
  versions: SpecVersions | undefined,
  i: number,
) => {
  if (!versions) return undefined
  const { now, after, locals = 0, isHold } = versions
  if (i === now) return "now"
  if (i === after) return isHold ? "hold" : "after"
  if (!isHold && i > after && i <= after + locals) return "local"
  return undefined
}

/** 新舊對照表的一欄要掛的 class：上色的最後一欄多一個收尾的圓角，再往右是寫說明的欄 */
export const getSpecVersionClass = (
  versions: SpecVersions | undefined,
  i: number,
) => {
  if (!versions) return undefined
  const end = versions.after + (versions.locals ?? 0)
  if (i > end) return "specSection-ver--note"

  const version = getSpecVersion(versions, i)
  if (!version) return undefined
  return `specSection-ver--${version}${i === end ? " specSection-ver--end" : ""}`
}

/** 某個小節或某一列的網址，貼給別人打開就到那裡 */
export const getSpecItemLink = (no: string, row?: string) => {
  const { origin, pathname, hash } = window.location
  const [route] = hash.split("?")
  const search = new URLSearchParams({ [SPEC_AT_PARAM]: no })
  if (row) search.set(SPEC_ROW_PARAM, row)
  return `${origin}${pathname}${route}?${search}`
}

/** 按著鍵盤的組合鍵點連結：交給瀏覽器開新分頁或新視窗 */
export const isSpecNewTab = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

/** 規格文字裡，換一行用小字寫的記號「> 」 */
export const SPEC_SMALL_MARK = "> "
/** 每一行小字，連前面的換行 */
const SPEC_SMALL_ALL = /\n> ([^\n]*)/g

/** 自己佔一行的小籤 {{add|新增一筆}} */
export const SPEC_CHIP_PATTERN = /^\{\{(add|edit|reuse)\|([^}]+)\}\}$/
/** 每一顆小籤 */
const SPEC_CHIP_ALL = /\{\{\w+\|([^}]+)\}\}/g

/** 規則表一列的名字：第一格去掉小字、參照與粗體記號後的字，給參照指過來用 */
export const getSpecRowKey = (cell: string) =>
  cell
    .replace(SPEC_SMALL_ALL, "")
    .replace(SPEC_REF_ALL, "")
    .replace(/\*\*/g, "")
    .trim()

/** 同名的幾列要分開時，列名與新字中間的記號 */
const SPEC_ROW_EXACT = " → "

/** 規則表一列的完整名字：列名加第二格的字，同名的幾列靠它分開 */
export const getSpecRowFullKey = (cells: string[]) =>
  cells.slice(0, 2).map(getSpecRowKey).join(SPEC_ROW_EXACT)

/** 規則表一列的完整名字再加它的代號，完整名字也一樣的幾列靠它分開 */
export const getSpecRowIdKey = (cells: string[], id: string) =>
  `${getSpecRowFullKey(cells)} ${id}`

/** 規則表的列分組：要合併時，接連幾列的列名一樣就放一組，其餘一列一組 */
export const getSpecRowGroups = <Row extends { cells: string[] }>(
  rows: Row[],
  isGrouped = false,
) => {
  const getKey = (row?: Row) => getSpecRowKey(row?.cells[0] ?? "")

  return rows.reduce<Row[][]>((groups, row, i) => {
    const last = groups[groups.length - 1]
    if (!last || !isGrouped || getKey(rows[i - 1]) !== getKey(row))
      return [...groups, [row]]
    return [...groups.slice(0, -1), [...last, row]]
  }, [])
}

/** 指回規則表某一列的每一句：用列名指的、用完整名字指的都算 */
export const getSpecRowLinks = (
  index: SpecIndex,
  no: string,
  cells: string[],
): SpecBacklink[] => {
  const keys = [getSpecRowKey(cells[0] ?? ""), getSpecRowFullKey(cells)]
  const links = keys.flatMap(
    (row) => index.backlinks.get(getSpecIndexKey(no, row)) ?? [],
  )
  return [...new Set(links)]
}

/** 索引的 key：小節編號，指到列就加上列名 */
export const getSpecIndexKey = (no: string, row?: string) =>
  row ? `${no}#${row}` : no

/** 規格文字裡的粗體記號 **文字** */
export const SPEC_BOLD_PATTERN = /\*\*([^*]+)\*\*/
/** 章節外框的顏色有幾個，跟 theme.scss 的 --ui-chapter-bg-* 同數 */
export const SPEC_CHAPTER_HUE_COUNT = 7
/** 記住規格書主題的 localStorage 鍵，跟樣品頁分開記 */
const SPEC_THEME_KEY = "spec-theme"

/** 上次選的主題，沒選過是淺色 */
export const readSpecTheme = (): SpecTheme =>
  localStorage.getItem(SPEC_THEME_KEY) === "dark" ? "dark" : "light"

/**
 * 套用主題：寫到 html 的 data-spec-theme（theme.scss 照它換整組變數）並記住。
 * 換的那一刻先掛 data-spec-swap 關掉所有顏色過渡，畫完兩幀再拿掉：
 * 不關的話每個元素各自從舊色過渡到新色，中途會閃出白塊
 */
export const applySpecTheme = (theme: SpecTheme) => {
  const root = document.documentElement
  if (root.dataset.specTheme && root.dataset.specTheme !== theme) {
    root.dataset.specSwap = ""
    requestAnimationFrame(() =>
      requestAnimationFrame(() => delete root.dataset.specSwap),
    )
  }
  root.dataset.specTheme = theme
  localStorage.setItem(SPEC_THEME_KEY, theme)
}

/** 離開規格書 → 拿掉 html 上的主題，別的頁維持淺色 */
export const clearSpecTheme = () => {
  delete document.documentElement.dataset.specTheme
}

/** 記住規格書繁簡的 localStorage 鍵 */
const SPEC_LANG_KEY = "spec-lang"

/** 上次選的文字，沒選過是繁體 */
export const readSpecLang = (): SpecLang =>
  localStorage.getItem(SPEC_LANG_KEY) === "cn" ? "cn" : "tw"

/** 記住選的文字 */
export const saveSpecLang = (lang: SpecLang) =>
  localStorage.setItem(SPEC_LANG_KEY, lang)

/**
 * 把畫面上的字換成簡體，回傳一個換回繁體的函數。
 *
 * 做法：直接換頁面上每一段文字，之後新出現或被改掉的文字也跟著換。
 * 內容、示意畫面、放大的彈窗都照得到，各頁不用為了簡體另外寫東西。
 *
 * 換回繁體：只還原還停在簡體的那幾段。
 * 中途被畫面更新過的文字已經是新的繁體，不去動它
 */
export const startSpecSimplified = (convert: (text: string) => string) => {
  /** 換過的每一段文字：原本的與換成的 */
  const records = new Map<Text, { origin: string; converted: string }>()

  const apply = (node: Text) => {
    const value = node.nodeValue ?? ""
    if (records.get(node)?.converted === value) return
    const converted = convert(value)
    records.set(node, { origin: value, converted })
    if (converted !== value) node.nodeValue = converted
  }

  const walk = (root: Node) => {
    if (root instanceof Text) return apply(root)
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      if (walker.currentNode instanceof Text) apply(walker.currentNode)
    }
  }

  const observer = new MutationObserver((mutations) =>
    mutations.forEach((mutation) => {
      if (mutation.target instanceof Text) return apply(mutation.target)
      mutation.addedNodes.forEach(walk)
    }),
  )

  walk(document.body)
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  })

  return () => {
    observer.disconnect()
    records.forEach(({ origin, converted }, node) => {
      if (node.nodeValue === converted) node.nodeValue = origin
    })
  }
}

/** 文案模板裡的變數 {名稱} */
export const SPEC_VAR_PATTERN = /\{([^}]+)\}/

/** 規則表一列開頭的小節編號，給參照跳過來用 */
export const getSpecRowNo = (cell: string) =>
  cell.match(/^\d+(?:\.\d+)+(?=\s)/)?.[0]

/** 規則表的格子短到不該折行：六個字以內、沒有換行與參照 */
export const isSpecShortCell = (cell: string) =>
  cell.length <= 6 && !cell.includes("\n") && !cell.includes("[[")

/** 規則表的第一格只是序號（1、2、3）：這一欄不用留列名的寬度 */
export const isSpecIndexCell = (cell: string) => /^\d{1,3}$/.test(cell)

/** 點了列裡面的小元件 → 不算點了那一列 */
export const stopSpecClick = (event: SyntheticEvent) => event.stopPropagation()

/**
 * 這一頁有的小節編號：小節自己的，加上規則表每一列開頭寫的。
 * 用在參照（Rich）判斷能不能點了跳過去
 */
export const getSpecLocalRefs = (sections: SpecSection[]) => {
  const refs = new Set<string>()
  sections.forEach((section) =>
    section.items.forEach((item) => {
      if (!item.isLegacy || item.keepNo) refs.add(item.no)
      item.blocks.forEach((block) => {
        if (block.type !== "table") return
        block.rows.forEach((row) => {
          const no = getSpecRowNo(row.cells[0] ?? "")
          if (no) refs.add(no)
        })
      })
    }),
  )
  return refs
}

/**
 * 把章節照導覽的分類切成幾段：同一個分類連著的幾章一段。
 * 用在左邊的章節導覽
 */
export const getSpecNavParts = <Scene extends string>(
  sections: SpecSection<Scene>[],
) =>
  sections.reduce<SpecNavPart<Scene>[]>((parts, section) => {
    const last = parts[parts.length - 1]
    if (last && last.group === section.group) {
      return [
        ...parts.slice(0, -1),
        { ...last, sections: [...last.sections, section] },
      ]
    }
    return [...parts, { group: section.group, sections: [section] }]
  }, [])

/** 導覽的分類展開要多久（毫秒），展開完才量得到裡面章節的位置 */
export const SPEC_NAV_FOLD_MS = 400

/** 一個分類從第幾章到第幾章，只有一章就只寫那一章 */
export const getSpecNavRange = (sections: SpecSection[]) => {
  const first = sections[0]?.no ?? ""
  const last = sections[sections.length - 1]?.no ?? ""
  return first === last ? first : `${first}–${last}`
}

/** 整頁要讀者決定的每一題，連同它所在的小節 */
export const getSpecChoices = (sections: SpecSection[]) =>
  sections.flatMap((section) =>
    section.items.flatMap((item) =>
      item.blocks
        .filter((block): block is SpecChoiceBlock => block.type === "choice")
        .map((block) => ({ item, block })),
    ),
  )

/** 一塊內容連到哪些畫面，照出現的順序 */
const getSpecBlockScenes = (block: SpecBlock): string[] => {
  if (block.type === "table" || block.type === "matrix")
    return block.rows.flatMap((row) => row.scene ?? [])
  if (block.type === "compare")
    return block.rows.flatMap((row) => row.cells.map((cell) => cell.scene))
  if (block.type === "choice")
    return block.options.flatMap((option) => option.scene ?? [])
  if (block.type === "steps")
    return block.items.flatMap((step) => [
      step.scene,
      ...(step.branches ?? []).map((branch) => branch.scene),
    ])
  if (block.type === "switches")
    return block.cases.flatMap((item) => item.scene ?? [])
  return []
}

/**
 * 讀到這一章時右側該換成哪張畫面，以及那張畫面在這一章的哪個小節。
 * 這一章沒有任何畫面就沒有。
 * 取法：章自己指定的 → 這一章有起始畫面就用起始畫面 → 這一章第一張
 */
export const getSpecChapterScene = (
  section: SpecSection,
  defaultScene: string | undefined,
): { scene: string; no: string } | null => {
  const found = section.items.flatMap((item) =>
    item.blocks
      .flatMap(getSpecBlockScenes)
      .map((scene) => ({ scene, no: item.no })),
  )
  const first = found[0]
  // 沒有任何一列連到畫面 → 章自己有指定就照樣放
  if (!first)
    return section.scene
      ? { scene: section.scene, no: section.items[0]?.no ?? section.no }
      : null
  const wanted =
    section.scene ??
    (found.some((item) => item.scene === defaultScene)
      ? defaultScene
      : undefined) ??
    first.scene
  return (
    found.find((item) => item.scene === wanted) ?? { ...first, scene: wanted }
  )
}

/**
 * 每一張畫面的出處：它第一次出現在哪個小節。
 * 用在從示意畫面上點過來、沒有小節可以報的時候
 */
export const getSpecSceneSources = (sections: SpecSection[]) => {
  const sources = new Map<string, string>()
  // 同一章裡先看表格這類一列一張的，步驟的畫面排後面：同一張兩邊都有時，表格那一列才找得到原句
  const passes = [
    (block: SpecBlock) => block.type !== "steps",
    (block: SpecBlock) => block.type === "steps",
  ]
  sections.forEach((section) =>
    passes.forEach((isWanted) =>
      section.items.forEach((item) =>
        item.blocks
          .filter(isWanted)
          .flatMap(getSpecBlockScenes)
          .forEach((scene) => {
            if (!sources.has(scene)) sources.set(scene, item.no)
          }),
      ),
    ),
  )
  return sources
}

/** 用小節編號查出處，查不到就沒有 */
export const getSpecSource = (
  sections: SpecSection[],
  no: string | undefined,
): SpecSource | null => {
  if (!no) return null
  const section = sections.find((item) =>
    item.items.some((child) => child.no === no),
  )
  const item = section?.items.find((child) => child.no === no)
  if (!section || !item) return null
  return { no, title: item.title, chapterNo: section.no }
}

/** 點參照跳過去，隔超過幾個畫面高就直接到位，不一路捲過去 */
export const SPEC_REF_DIRECT_SCREENS = 1.5

/** 跳到的小節，標題離內容區頂端留多少 */
export const SPEC_REF_LAND_GAP = 96

/**
 * 找某個編號在中間欄的位置：小節優先，沒有這個小節才找規則表開頭寫著這個編號的那一列。
 * 總覽表的列名常常就是別的小節的編號，不分先後會停在總覽表
 */
export const findSpecItem = (main: HTMLElement, no: string) =>
  main.querySelector<HTMLElement>(`.specSection-panel[data-item="${no}"]`) ??
  main.querySelector<HTMLElement>(`[data-item="${no}"]`)

/** 找某個小節規則表裡的一列，找不到這一列就退回那個小節 */
export const findSpecRow = (
  main: HTMLElement,
  no: string,
  row: string | null,
) => {
  const item = findSpecItem(main, no)
  if (!item || !row) return item
  const rows = Array.from(item.querySelectorAll<HTMLElement>("[data-row]"))
  return (
    rows.find(
      ({ dataset }) => dataset.row === row || dataset.rowFull === row,
    ) ?? item
  )
}

/** 開頭總覽在內容裡的編號，不是章號，不顯示出來 */
export const SPEC_OVERVIEW_NO = "overview"

/** 瀏覽紀錄裡記「從哪裡跳過來」的欄位名 */
export const SPEC_BACK_STATE = "specBack"
/** 返回條在內容頂端佔掉的高度，落在章開頭時多讓這一段 */
export const SPEC_BACK_BAR_GAP = 44
/** 返回條上的列名最多幾個字 */
const SPEC_BACK_ROW_MAX = 14

/**
 * 返回條上寫的「從哪裡來」：小節編號，點的是規則表的一列就加上列名。
 * 用在參照跳轉（useSpecJump）
 */
export const getSpecBackLabel = (el: Element | null | undefined) => {
  const item = el?.closest<HTMLElement>(":not(tr)[data-item]")
  const no = item?.dataset.item ?? ""
  const row = el?.closest<HTMLElement>("tr[data-row]")?.dataset.row ?? ""
  const title = item?.querySelector(".specSection-itemTitle")?.textContent ?? ""
  // 點的是章導言裡的參照 → 寫章的編號與名稱；開頭總覽沒有章號，只寫名稱
  const chapter = el?.closest<HTMLElement>("section[data-no]")
  const chapterNo = chapter?.dataset.no ?? ""
  const chapterTitle = chapter?.querySelector("h2")?.textContent ?? ""
  if (chapterNo === SPEC_OVERVIEW_NO) return chapterTitle
  if (!item) return `${chapterNo} ${chapterTitle}`.trim()
  if (!row) return `${no} ${title}`.trim()
  const name =
    row.length > SPEC_BACK_ROW_MAX ? `${row.slice(0, SPEC_BACK_ROW_MAX)}…` : row
  return `${no}「${name}」`
}

/** 從瀏覽紀錄讀出「從哪裡跳過來」，不是跳過來的回 null */
export const readSpecBackLabel = (state: unknown) => {
  if (!state || typeof state !== "object" || !(SPEC_BACK_STATE in state))
    return null
  const label = state[SPEC_BACK_STATE]
  return typeof label === "string" ? label : null
}

/** 落在一列時，那一列離內容區頂端是內容區高度的幾分之幾 */
export const SPEC_ROW_LAND_RATIO = 1 / 3

/** 網址上記是哪一列的參數 */
export const SPEC_ROW_PARAM = "row"

/** 標在落點那一列上的屬性，離開這筆瀏覽紀錄才拿掉 */
export const SPEC_LANDED_ATTR = "data-landed"

/** 跳到一章的第一個小節，章標題離內容區頂端留多少 */
export const SPEC_CHAPTER_LAND_GAP = 28

/** 落地之後最多再對準多久（毫秒） */
const SPEC_KEEP_LAND_MS = 4000

/** 讀者動手的幾種方式，任一種發生就不再對準 */
const SPEC_TOUCH_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"]

/**
 * 剛打開時字體與圖還沒到齊，上面的內容高度還會變 → 一直對準，直到讀者動手。
 * 用在參照跳轉（useSpecJump）
 *
 * land → 捲到落點
 * 回傳 → 停止對準
 */
export const keepSpecLanded = (main: HTMLElement, land: () => void) => {
  const observer = new ResizeObserver(land)
  const controller = new AbortController()
  const stop = () => {
    observer.disconnect()
    controller.abort()
    window.clearTimeout(timer)
  }
  const timer = window.setTimeout(stop, SPEC_KEEP_LAND_MS)

  Array.from(main.children).forEach((el) => observer.observe(el))
  SPEC_TOUCH_EVENTS.forEach((name) =>
    window.addEventListener(name, stop, { signal: controller.signal }),
  )
  return stop
}

/** 網址上記小節編號的參數，貼給別人打開就到那一節 */
export const SPEC_AT_PARAM = "at"

/** 落點亮一下 */
export const SPEC_LAND_FLASH: Keyframe[] = [{ opacity: 0.3 }, { opacity: 1 }]

/** 落點亮一下多久 */
export const SPEC_LAND_FLASH_TIMING: KeyframeAnimationOptions = {
  duration: 600,
  easing: "ease-out",
}

/** 新字還沒決定的一列，標在新字下面的字 */
export const SPEC_PENDING_LABEL = "還沒決定"

/** 規格文字轉成純文字：小字放進括號，參照寫成「（見 3.2）」，小籤與粗體只留字 */
export const toSpecPlain = (text: string) =>
  text
    .replace(SPEC_SMALL_ALL, "（$1）")
    .replace(SPEC_CHIP_ALL, "$1")
    .replace(SPEC_REF_ALL, (_, token: string) => {
      const target = parseSpecRef(token)
      return target.isBare ? target.no : `（${getSpecRefText(target)}）`
    })
    .replace(/\*\*/g, "")

/**
 * 條件撥成這個組合時，原文寫的結果；沒寫就沒有。
 * 用在可以撥的條件（Switches）
 */
export const findSpecSwitchCase = (
  cases: SpecSwitchCase[],
  picked: number[],
): SpecSwitchCase | null =>
  cases.find((item) =>
    item.when.every((value, i) => value === -1 || value === picked[i]),
  ) ?? null

/** 點章節跳過去，隔幾章以上就直接到位，不一路捲過去 */
export const SPEC_JUMP_DIRECT_FROM = 3

/** 示意畫面上的鈕按下去的樣子停多久（毫秒），停完畫面才換 */
export const SPEC_TAP_MS = 140

/** 蓋在示意畫面上的那一層是誰跳的，各自顯示的字 */
export const SPEC_LAYER_LABELS: Record<SpecLayer, string> = {
  app: "App 彈窗",
  system: "手機系統",
  unknown: "原文沒寫是誰跳的",
}

/** 寬畫面縮到這個倍率以下就給「放大」鈕 */
export const SPEC_FIT_ENLARGE_BELOW = 0.85

/** 寬畫面最多縮到這個倍率，再小字就看不清，改成左右捲動 */
export const SPEC_FIT_MIN_SCALE = 0.7

/** 放大看的畫面跟視窗左右一共留多少 */
export const SPEC_FIT_MODAL_GAP = 96
