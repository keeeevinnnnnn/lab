import type {
  SpecBacklink,
  SpecBlock,
  SpecChoiceBlock,
  SpecIndex,
  SpecItem,
  SpecLang,
  SpecLayer,
  SpecMark,
  SpecNavPart,
  SpecSource,
  SpecSection,
  SpecSwitch,
  SpecSwitchCase,
  SpecTheme,
  SpecVersions,
} from "./types"
import type { SyntheticEvent } from "react"

/** 文字裡的參照 [[4.3.5]] */
export const SPEC_REF_PATTERN = /\[\[(=?[\d.]+(?:#[^\]|]+)?(?:\|[^\]]+)?)\]\]/

/** 同一個記號，整段文字一次找完用 */
export const SPEC_REF_ALL = new RegExp(SPEC_REF_PATTERN.source, "g")

/** 一顆參照指到哪 */
export type SpecRefTarget = {
  /** 小節編號 */
  no: string
  /** 那一節規則表的哪一列：那一列第一格的字 */
  row?: string
  /** 畫面上怎麼稱呼那一列，沒寫就用列名 */
  label?: string
  /** 只顯示編號本身，不帶「見」：總覽表的列名用 */
  isBare: boolean
}

/**
 * 拆開參照記號裡的字。
 * 3.7 → 整節
 * 3.7#列名 → 那一節規則表的某一列
 * 3.7#列名|短稱 → 同上，畫面上用短稱
 * =3.1 → 只顯示編號
 */
export const parseSpecRef = (token: string): SpecRefTarget => {
  const isBare = token.startsWith("=")
  const [target = "", label] = (isBare ? token.slice(1) : token).split("|")
  const [no = "", row] = target.split("#")
  return { no, row, label, isBare }
}

/** 參照在畫面上的字 */
export const getSpecRefText = ({ no, row, label, isBare }: SpecRefTarget) => {
  if (isBare) return no
  if (!row) return `見 ${no}`
  return `見 ${no} ${label ?? `「${row}」`}`
}

/** 短籤上的名字最多幾個字，超過就截斷 */
const SPEC_CHIP_MAX = 7

/** 參照短籤上編號後面的名字：短稱優先，其次列名，太長就截斷；指到整節的沒有 */
export const getSpecRefChip = ({ row, label }: SpecRefTarget) => {
  const name = label ?? row ?? ""
  return name.length > SPEC_CHIP_MAX ? `${name.slice(0, SPEC_CHIP_MAX)}…` : name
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

/** 新舊對照表的一欄要掛的 class，上色的最後一欄多一個收尾的圓角 */
export const getSpecVersionClass = (
  versions: SpecVersions | undefined,
  i: number,
) => {
  const version = getSpecVersion(versions, i)
  if (!versions || !version) return undefined
  const isEnd = i === versions.after + (versions.locals ?? 0)
  return `specSection-ver--${version}${isEnd ? " specSection-ver--end" : ""}`
}

/** 某個小節的網址，貼給別人打開就到那一節 */
export const getSpecItemLink = (no: string) => {
  const { origin, pathname, hash } = window.location
  const [route] = hash.split("?")
  return `${origin}${pathname}${route}?${SPEC_AT_PARAM}=${no}`
}

/** 規則表一列的名字：第一格去掉參照與粗體記號後的字，給參照指過來用 */
export const getSpecRowKey = (cell: string) =>
  cell.replace(SPEC_REF_ALL, "").replace(/\*\*/g, "").trim()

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
  if (!first) return null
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
  return rows.find((el) => el.dataset.row === row) ?? item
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

/** 網址上記小節編號的參數，貼給別人打開就到那一節 */
export const SPEC_AT_PARAM = "at"

/** 落點亮一下 */
export const SPEC_LAND_FLASH: Keyframe[] = [{ opacity: 0.3 }, { opacity: 1 }]

/** 落點亮一下多久 */
export const SPEC_LAND_FLASH_TIMING: KeyframeAnimationOptions = {
  duration: 600,
  easing: "ease-out",
}

/** 總覽表的記號寫成字 */
const SPEC_MARK_TEXT: Record<SpecMark, string> = {
  on: "看得到",
  off: "看不到",
  unknown: "規格沒寫",
}

/** 規格文字轉成純文字：參照寫成「（見 3.2）」，粗體記號拿掉 */
export const toSpecPlain = (text: string) =>
  text
    .replace(SPEC_REF_ALL, (_, token: string) => {
      const target = parseSpecRef(token)
      return target.isBare ? target.no : `（${getSpecRefText(target)}）`
    })
    .replace(/\*\*/g, "")

/** 可以撥的條件每一種組合，各撥到第幾個選項 */
export const getSpecSwitchCombos = (items: SpecSwitch[]): number[][] =>
  items.reduce<number[][]>(
    (combos, item) =>
      combos.flatMap((combo) => item.options.map((_, i) => [...combo, i])),
    [[]],
  )

/** 表格的一列寫成一行，格子裡的換行改成斜線 */
const toSpecLine = (cells: string[]) =>
  cells.map((cell) => cell.replace(/\n/g, " ／ ")).join("｜")

/**
 * 一個小節還沒定案的事寫成純文字：
 * getRow → 規則表某一列的，接在那一列後面，只寫出處
 * rest → 沒有指到哪一列的，寫在小節標題下，連問的話一起寫
 */
const getSpecMarks = (item: SpecItem, index: SpecIndex) => {
  /** 某一列指回來的每一句 */
  const getLinks = (cells: string[]) =>
    index.backlinks.get(
      getSpecIndexKey(item.no, getSpecRowKey(cells[0] ?? "")),
    ) ?? []
  /** 已經接在某一列後面的 */
  const placed = new Set<SpecBacklink>(
    item.blocks.flatMap((block) =>
      block.type === "table"
        ? block.rows.flatMap((row) => getLinks(row.cells))
        : [],
    ),
  )

  return {
    getRow: (cells: string[]) =>
      getLinks(cells)
        .map((link) => `〔${link.label}：見 ${link.name}〕`)
        .join(""),
    rest: (index.backlinks.get(item.no) ?? [])
      .filter((link) => !placed.has(link))
      .map((link) => `〔${link.label}：${link.text}（見 ${link.name}）〕`),
  }
}

/**
 * 一塊內容寫成純文字，分頁與可以撥的內容全部展開。
 * getMark → 規則表某一列還沒定案時，接在那一列後面的字
 */
const formatSpecBlock = (
  block: SpecBlock,
  getMark: (cells: string[]) => string,
): string[] => {
  if (block.type === "text")
    return [block.tag ? `【${block.tag.label}】${block.text}` : block.text]
  if (block.type === "notes") return block.items.map((item) => `- ${item}`)
  if (block.type === "conditions")
    return [block.lead, ...block.items.map((item, i) => `${i + 1}. ${item}`)]
  if (block.type === "table")
    return [
      toSpecLine(block.head),
      ...block.rows.map(
        (row) =>
          toSpecLine(row.cells) +
          (row.note ? `（調整：${row.note}）` : "") +
          getMark(row.cells),
      ),
    ]
  if (block.type === "compare")
    return [
      toSpecLine(block.head),
      ...block.rows.map((row) =>
        toSpecLine([row.label, ...row.cells.map((cell) => cell.text)]),
      ),
    ]
  if (block.type === "plans")
    return [
      `${block.tag ? `【${block.tag.label}】` : ""}${block.lead}`,
      ...block.items.map(
        (item) =>
          `- ${item.name}。${item.text}${item.source ? `（${item.source}）` : ""}`,
      ),
    ]
  if (block.type === "matrix")
    return [
      toSpecLine(block.head),
      ...block.rows.map((row) =>
        toSpecLine([
          row.label,
          ...row.cells.map(
            ([mark, text, sub]) =>
              // 格子自己有字就用它的字，記號只在沒字時寫出來
              `${text || SPEC_MARK_TEXT[mark]}${sub ? `（${sub}）` : ""}`,
          ),
        ]),
      ),
    ]
  if (block.type === "template")
    return [
      block.lead,
      ...block.lines,
      ...block.vars.map((item) => `${item.names.join("、")}：${item.text}`),
      `例：${block.example}`,
      ...(block.foot ? [block.foot] : []),
    ]
  if (block.type === "statuses")
    return block.items.map((item) => `${item.when}：${item.look}`)
  if (block.type === "steps")
    return block.items.flatMap((step, i) => [
      `步驟 ${i + 1}：${step.label}`,
      ...step.lines.map((line) => `  ${line}`),
      ...(step.branches
        ? [
            `  這一步會停下來的情況：${step.branches.map((branch) => branch.label).join("、")}`,
          ]
        : []),
    ])
  if (block.type === "journey")
    return block.items.flatMap((journey) => [
      `路線：${journey.label}`,
      ...journey.stops.map(
        (stop, i) =>
          `  ${i + 1}. ${stop.via ? `按「${stop.via}」→ ` : ""}${stop.label}${stop.from ? `（見 ${stop.from}）` : ""}`,
      ),
      `  ${journey.end.isDone ? "走完" : "原文寫到這裡"}：${journey.end.text}`,
    ])
  if (block.type === "switches")
    return [
      ...block.cases.map((item) => {
        const when = item.when.flatMap((value, i) =>
          value === -1
            ? []
            : `${block.items[i]?.label}＝${block.items[i]?.options[value]}`,
        )
        return `${when.join("，")} → ${item.text}`
      }),
      // 每一種組合都有結果就不用寫這一句
      ...(getSpecSwitchCombos(block.items).every((combo) =>
        findSpecSwitchCase(block.cases, combo),
      )
        ? []
        : ["其餘的組合：原文沒寫"]),
    ]
  return [
    ...(block.title ? [block.title] : []),
    ...block.options.map(
      (option) => `- ${option.label}${option.text ? `：${option.text}` : ""}`,
    ),
  ]
}

/**
 * 整份規格寫成純文字：每一步、每一條路、每一種條件組合都展開。
 * 用在導覽的「複製全文」，給要把規格交給 AI 讀的人。
 * 我們整理的小節，標題後面標明不是原文。
 * 還沒定案的小節與列，標明問題寫在哪裡。
 * intro → 開頭總覽的純文字，接在標題後面
 */
export const formatSpecText = (
  title: string,
  sections: SpecSection[],
  index: SpecIndex,
  intro?: string,
) =>
  [
    `${title}（規格書全文，步驟與條件組合全部展開）`,
    // 整份都定案就不用寫這一句
    ...(index.backlinks.size
      ? [
          "結尾帶〔〕並寫著「見 某節」的列或小節還沒有定案，要先看它指到的地方，不要直接拿來寫測試或開工。",
        ]
      : []),
    ...(intro ? ["", intro] : []),
    ...sections.flatMap((section) => [
      "",
      `# ${section.no} ${section.title}${section.tone === "ask" ? "〔整章待產品確認〕" : ""}`,
      ...(section.copyNote ? [`〔${section.copyNote}〕`] : []),
      ...(section.summary ? [section.summary] : []),
      ...section.items.flatMap((item) => {
        const marks = getSpecMarks(item, index)

        return [
          "",
          `## ${item.isLegacy && !item.keepNo ? "" : `${item.no} `}${item.title}${item.isDigest ? "〔整理，原文沒有這一節〕" : ""}${item.isLegacy ? "〔第一期已上線，本期不變動〕" : ""}`,
          ...(item.copyNote ? [`〔${item.copyNote}〕`] : []),
          ...marks.rest,
          ...item.blocks.flatMap((block) =>
            formatSpecBlock(block, marks.getRow),
          ),
        ]
      }),
    ]),
  ]
    .map(toSpecPlain)
    .join("\n")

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
