import {
  SPEC_DECK_PHONE_MAX,
  SPEC_DECK_ROOM,
  SPEC_DECK_SHORT_RATIO,
  SPEC_DECK_WIDE_DEFAULT,
} from "../../constants"

/** 示意畫面在大畫面上怎麼放 */
export type SceneLayout = {
  /**
   * 畫面的種類，寫在示意畫面的 data-shot：
   * phone → 手機
   * panel → 一塊面板
   * wide → 後台
   **/
  kind: string
  /** 後台很矮，浮在中間不鋪滿 */
  isShort: boolean
  /** 每一張的寬度與縮放，不放的是 undefined */
  pics: ({ width?: number; zoom: number } | undefined)[]
}

/**
 * 量畫好的示意畫面，決定放哪幾張、縮到多大。
 * 只放跟第一張同一種的，字完全一樣的不重複；手機最多三支，後台只放一張。
 * 一張都沒有標 data-shot 就回傳 null
 */
export const arrangeScenes = (root: HTMLElement): SceneLayout | null => {
  const shots = [...root.querySelectorAll("[data-pic]")].map((pic) =>
    pic.querySelector<HTMLElement>("[data-shot]"),
  )
  const kind = shots.find(Boolean)?.dataset.shot
  if (!kind) return null

  const isWide = kind === "wide"
  const max = isWide ? 1 : SPEC_DECK_PHONE_MAX
  const kept = shots
    .flatMap((el, index) =>
      el?.dataset.shot === kind ? { el, index, text: el.textContent } : [],
    )
    .filter(({ text }, i, all) => all.findIndex((it) => it.text === text) === i)
    .slice(0, max)
  /** 只有放得上去的那幾張有大小 */
  const toPics = (zoom: number, getWidth: (el: HTMLElement) => number) =>
    shots.map((_, index) => {
      const el = kept.find((it) => it.index === index)?.el
      return el && { width: getWidth(el) || undefined, zoom }
    })
  const getDesignWidth = (el: HTMLElement) => Number(el.dataset.width)

  const { width, height, pad, gap, maxZoom } = SPEC_DECK_ROOM
  // 後台：鋪滿整個寬度
  if (isWide) {
    const first = kept[0]?.el
    const design = (first && getDesignWidth(first)) || SPEC_DECK_WIDE_DEFAULT
    const zoom = width / design
    return {
      kind,
      isShort:
        (first?.offsetHeight ?? 0) * zoom < height * SPEC_DECK_SHORT_RATIO,
      pics: toPics(zoom, () => design),
    }
  }

  // 手機與面板：並排起來剛好放得下
  const tall = Math.max(1, ...kept.map(({ el }) => el.offsetHeight))
  const wide = kept.reduce(
    (sum, { el }) => sum + (getDesignWidth(el) || el.offsetWidth),
    0,
  )
  const zoom = Math.min(
    (height - pad * 2) / tall,
    (width - pad * 2 - gap * (kept.length - 1)) / wide,
    maxZoom,
  )
  return { kind, isShort: false, pics: toPics(zoom, getDesignWidth) }
}
