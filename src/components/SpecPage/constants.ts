import type {
  SpecBlock,
  SpecChapterEntry,
  SpecChoiceBlock,
  SpecLang,
  SpecLayer,
  SpecNavPart,
  SpecSource,
  SpecSection,
  SpecSwitchCase,
  SpecTheme,
} from "./types"
import type { SyntheticEvent } from "react"

/** 文字裡的參照 [[4.3.5]] */
export const SPEC_REF_PATTERN = /\[\[([\d.]+)\]\]/
/** 章節外框的顏色有幾個，跟 theme.scss 的 --ui-chapter-bg-* 同數 */
export const SPEC_CHAPTER_HUE_COUNT = 7
/** 記住規格書主題的 localStorage 鍵，跟樣品頁分開記 */
const SPEC_THEME_KEY = "spec-theme"

/** 上次選的主題，沒選過是淺色 */
export const readSpecTheme = (): SpecTheme =>
  localStorage.getItem(SPEC_THEME_KEY) === "dark" ? "dark" : "light"

/** 套用主題：寫到 html 的 data-spec-theme（theme.scss 照它換整組變數）並記住 */
export const applySpecTheme = (theme: SpecTheme) => {
  document.documentElement.dataset.specTheme = theme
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
      if (!item.isLegacy) refs.add(item.no)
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
  return []
}

/**
 * 每一張畫面的出處：它第一次出現在哪個小節。
 * 用在從示意畫面上點過來、沒有小節可以報的時候
 */
export const getSpecSceneSources = (sections: SpecSection[]) => {
  const sources = new Map<string, string>()
  sections.forEach((section) =>
    section.items.forEach((item) =>
      item.blocks.flatMap(getSpecBlockScenes).forEach((scene) => {
        if (!sources.has(scene)) sources.set(scene, item.no)
      }),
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

/** 某一章可以直接看的第一張畫面，整章沒有畫面就沒有 */
export const getSpecChapterEntry = (
  sections: SpecSection[],
  chapterNo: string | undefined,
): SpecChapterEntry | null => {
  const section = sections.find((item) => item.no === chapterNo)
  if (!section) return null
  const entries = section.items.flatMap((item) =>
    item.blocks
      .flatMap(getSpecBlockScenes)
      .map((scene) => ({ chapterNo: section.no, scene, no: item.no })),
  )
  return entries[0] ?? null
}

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

/**
 * 把每一題選了什麼整理成純文字，沒選的列成「未決定」。
 * 用在頁面最下面的「複製我的決定」
 */
export const formatSpecAnswers = (
  title: string,
  sections: SpecSection[],
  answers: Record<string, string>,
) =>
  [
    title,
    ...getSpecChoices(sections).map(({ item, block }) => {
      const picked = block.options.find(
        (option) => option.value === answers[block.id],
      )
      const name = block.title ? `${item.title} · ${block.title}` : item.title
      return `${item.no} ${name}：${picked?.label ?? "未決定"}`
    }),
  ].join("\n")
