import "./index.scss"
import { flushSync } from "react-dom"

/**
 * 換畫面的方向：
 * in → 首頁打開某一節
 * out → 回首頁
 * swap → 換到另一節
 **/
type DeckWay = "in" | "out" | "swap"

/** 主視覺與內容在過場裡的名字，跟樣式檔同一組 */
const HERO_NAME = "deck-hero"
const PAGE_NAME = "deck-page"

/** 打開後的那一頁 */
const PAGE = `[data-deck-part="page"]`
/** 打開後的主視覺，由上往下找：頁面指定的 → 示意畫面 → 整塊面板 */
const HEROES = [
  "[data-hero], [data-hero-last] > :last-child",
  "[data-shot]",
  ".specSection-panel",
]
/** 大畫面上會長大的那一塊：手機是第一支，其餘是整張畫面 */
const COVER_HEROES = [
  `[data-on] [data-pics]:not([data-pics="wide"]) [data-pic]:not([hidden]) [data-shot]`,
  "[data-cover-art]",
]

/** 正在播的過場，沒有在播就是 null */
let running: {
  way: DeckWay
  transition: ReturnType<typeof document.startViewTransition>
  onStop: () => void
} | null = null

/** 照順序找第一種看得到的，同一種可能有好幾張 */
const findShown = (root: ParentNode | null, queries: string[]) =>
  queries
    .map((query) =>
      [...(root?.querySelectorAll<HTMLElement>(query) ?? [])].filter((el) =>
        el.checkVisibility({ visibilityProperty: true }),
      ),
    )
    .find((els) => els.length > 0) ?? []

const findPage = () => document.querySelector<HTMLElement>(PAGE)
/** 整頁放大了幾倍 */
const readZoom = () =>
  document.querySelector<HTMLElement>(`[data-deck-part="head"]`)
    ?.currentCSSZoom ?? 1
/** 首頁的大畫面，現在放的是這一章才算 */
const findCover = (chapter: string) =>
  document.querySelector<HTMLElement>(`[data-cover="${chapter}"]`)
/** 底部的小節卡，有縮圖就取縮圖 */
const findTile = (no: string) => {
  const tile = document.querySelector<HTMLElement>(`[data-tile="${no}"]`)
  return tile?.querySelector<HTMLElement>("[data-thumb]") ?? tile
}

/** 主視覺落定時的圓角與影子，過場的框照著畫；整塊等比放大過的要乘回來 */
const readEdge = (el: HTMLElement) => {
  const { borderRadius, boxShadow } = getComputedStyle(el)
  const toReal = (value: string) =>
    value.replace(
      /([\d.]+)px/g,
      (_, size: string) => `${Number(size) * el.currentCSSZoom}px`,
    )
  return { radius: toReal(borderRadius), shadow: toReal(boxShadow) }
}

/** 主視覺露出來至少多高（px）才拿來過場 */
const VIEW_MIN = 80

/**
 * 主視覺在畫面上露出來的那一塊，過場只拿這一塊：
 * cut → 上面捲走了圖高的幾 %
 * isShort → 底部被小節卡那一段淡掉了
 **/
const readView = (hero: HTMLElement) => {
  const page = findPage()
  const style = page && getComputedStyle(page)
  /** 離上下緣多遠就完全淡掉 */
  const readFade = (name: string) =>
    (Number.parseFloat(style?.getPropertyValue(name) ?? "") || 0) * readZoom()
  const rect = hero.getBoundingClientRect()
  const top = Math.max(rect.top, readFade("--deck-fade-top"))
  const limit = window.innerHeight - readFade("--deck-fade-bottom")
  return {
    at: `translate(${rect.left}px, ${top}px)`,
    width: rect.width,
    height: Math.min(rect.bottom, limit) - top,
    cut: ((rect.top - top) / rect.height) * 100,
    isShort: rect.bottom > limit,
  }
}

/** 把露出來的那一塊交給樣式檔：from 是離開的那一頁，to 是要去的那一頁 */
const setView = (side: "from" | "to", view: ReturnType<typeof readView>) => {
  const { style } = document.documentElement
  style.setProperty(`--deck-${side}-at`, view.at)
  style.setProperty(`--deck-${side}-width`, `${view.width}px`)
  style.setProperty(`--deck-${side}-height`, `${view.height}px`)
  style.setProperty(`--deck-${side}-cut`, `${view.cut}%`)
}

type DeckMoveOptions = {
  way: DeckWay
  /** 從首頁的哪一章打開，或回到哪一章 */
  chapter: string
  /** 換到哪一節，回首頁沒有 */
  to?: string
  /** 換畫面 */
  onSwap: () => void
}

/** 換畫面時讓同一張圖從舊位置長成新的樣子；瀏覽器做不到或系統要求減少動態就直接換 */
export const startDeckMove = ({
  way,
  chapter,
  to,
  onSwap,
}: DeckMoveOptions) => {
  const root = document.documentElement
  const swap = () => {
    // 瀏覽器接著就要拍下新畫面，要當場換好
    // eslint-disable-next-line @eslint-react/dom-no-flush-sync
    flushSync(onSwap)
    // 回到首頁 → 焦點放回那一章的大畫面
    if (way === "out")
      findCover(chapter)
        ?.querySelector("button")
        ?.focus({ preventScroll: true })
  }

  // 上一次還沒播完就又點了 → 跳過剩下的，直接做新的
  running?.transition.skipTransition()
  running?.onStop()
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (!document.startViewTransition || isCalm) return swap()

  const findCoverHero = () => findShown(findCover(chapter), COVER_HEROES)[0]
  const findHero = () => findShown(findPage(), HEROES)[0]
  /** 掛著過場名字的元素 */
  let named: HTMLElement[] = []
  const setName = (el: HTMLElement | null | undefined, name: string) => {
    if (!el) return
    el.style.setProperty("view-transition-name", name)
    named.push(el)
  }
  const clearNames = () => {
    named.forEach((el) => el.style.removeProperty("view-transition-name"))
    named = []
  }
  /** 播完了，或被下一次打斷 */
  let isOver = false
  const handleStop = () => {
    if (isOver) return
    isOver = true
    running = null
    clearNames()
    delete root.dataset.deckMove
    delete root.dataset.deckFrom
    delete root.dataset.deckShort
  }
  /** 離開的那一頁由露出來最多的那張主視覺接手，都捲到看不見就不用 */
  const setFrom = () => {
    const [most] = findShown(findPage(), HEROES)
      .map((hero) => ({ hero, view: readView(hero) }))
      .sort((a, b) => b.view.height - a.view.height)
    if (!most || most.view.height < VIEW_MIN) return
    setName(most.hero, HERO_NAME)
    setView("from", most.view)
    root.dataset.deckFrom = "page"
  }

  root.dataset.deckMove = way
  root.style.setProperty("--deck-move-zoom", `${readZoom()}`)
  if (way === "in") setName(findCoverHero(), HERO_NAME)
  if (way === "out") {
    setFrom()
    setName(findPage(), PAGE_NAME)
  }
  if (way === "swap") {
    // 換節從小節卡長大；換到別章沒有小節卡可以長，舊的那塊留在原地等新的蓋上
    const tile = to && findTile(to)
    if (tile) setName(tile, HERO_NAME)
    else setFrom()
  }

  const transition = document.startViewTransition(() => {
    clearNames()
    swap()
    if (isOver) return
    const hero = way === "out" ? findCoverHero() : findHero()
    setName(hero, HERO_NAME)
    if (way === "in") setName(findPage(), PAGE_NAME)
    if (!hero) return
    const { radius, shadow } = readEdge(hero)
    root.style.setProperty("--deck-hero-radius", radius)
    root.style.setProperty("--deck-hero-shadow", shadow)
    if (way === "out") return
    const view = readView(hero)
    setView("to", view)
    if (view.isShort) root.dataset.deckShort = ""
  })
  running = { way, transition, onStop: handleStop }
  transition.ready.catch(() => undefined)
  transition.finished.catch(() => undefined).then(handleStop)
}

/**
 * 過場播到一半的點擊，瀏覽器只會算在整頁上 → 跳過剩下的，再把這一下交給底下那顆。
 * 正在打開時只認頂列，連點兩下才不會點到裡面的字
 */
export const passDeckClick = (event: MouseEvent) => {
  if (!running || event.target !== document.documentElement) return
  const { way, transition } = running
  const { clientX, clientY } = event
  const pass = () =>
    requestAnimationFrame(() => {
      const el = document.elementFromPoint(clientX, clientY)
      if (way !== "out" && !el?.closest(`[data-deck-part="head"]`)) return
      el?.dispatchEvent(
        new MouseEvent("click", {
          bubbles: true,
          cancelable: true,
          clientX,
          clientY,
        }),
      )
    })
  transition.finished.then(pass, pass)
  transition.skipTransition()
}
