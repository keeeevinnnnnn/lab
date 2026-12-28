import "./index.scss"

/** 會從舊頁走到新頁的那一塊 */
const MORPH_CARD = `[data-morph="card"]`
/** 那一塊在過場裡的名字，跟樣式檔同一個 */
const MORPH_CARD_NAME = "morph-card"
/** 新頁最多等多久（ms），時間到就先換 */
const READY_TIMEOUT_MS = 600

/** 新頁擺好時要通知誰，沒有在換頁就是 null */
let notifyReady: (() => void) | null = null
/** 正在播的過場，沒有在播就是已經完成 */
let running: Promise<void> = Promise.resolve()
/** 讓正在播的過場直接跳到底 */
let skipRunning = () => {}

/** 卡片頁上的那一塊：跟入口在同一張卡裡 */
const findInCard = (name: string) =>
  document
    .querySelector(`[data-entry="${name}"]`)
    ?.closest("section")
    ?.querySelector<HTMLElement>(MORPH_CARD)

/** 對照頁上的那一塊：在大手機裡 */
const findInDetail = () =>
  document.querySelector<HTMLElement>(`[data-scene="phone"] ${MORPH_CARD}`)

/** 新頁擺好了（捲到該停的地方、圖也載好）→ 可以開始播 */
export const finishPageMorph = () => notifyReady?.()

/** 等過場播完，沒有在播就馬上繼續 */
export const waitPageMorph = () => running

/** 正從對照頁走回卡片頁 */
export const isPageMorphingBack = () =>
  document.documentElement.dataset.pageMorph === "out"

type PageMorphOptions = {
  /**
   * 往哪個方向：
   * in → 卡片頁進對照頁
   * out → 對照頁回卡片頁
   **/
  way: "in" | "out"
  /** 哪一件 */
  name: string
  /** 換頁 */
  onSwap: () => void
}

/** 換頁時讓同一塊東西從舊頁的位置走到新頁的位置；瀏覽器做不到或系統要求減少動態就直接換 */
export const startPageMorph = ({ way, name, onSwap }: PageMorphOptions) => {
  const { dataset } = document.documentElement
  const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  // 上一次還沒播完：同一個方向是連點，不重複換頁
  if (dataset.pageMorph === way) return
  // 反方向 → 上一次直接跳到底，這一次不播過場
  if (dataset.pageMorph) {
    skipRunning()
    return onSwap()
  }
  if (!document.startViewTransition || isStill) return onSwap()

  const findCard = () => findInCard(name)
  const [findOld, findNew] =
    way === "in" ? [findCard, findInDetail] : [findInDetail, findCard]
  const setName = (target: HTMLElement | null | undefined, value: string) =>
    target?.style.setProperty("view-transition-name", value)

  dataset.pageMorph = way
  setName(findOld(), MORPH_CARD_NAME)
  const transition = document.startViewTransition(async () => {
    const ready = new Promise<void>((resolve) => {
      notifyReady = resolve
      window.setTimeout(resolve, READY_TIMEOUT_MS)
    })
    onSwap()
    await ready
    notifyReady = null
    setName(findNew(), MORPH_CARD_NAME)
  })
  skipRunning = () => transition.skipTransition()
  // 過場中途被取消（切走分頁、縮放視窗、又換頁）→ 頁面照樣換好了，不用報錯
  transition.ready.catch(() => undefined)
  running = transition.finished
    .catch(() => undefined)
    .then(() => {
      delete dataset.pageMorph
      setName(findNew(), "")
    })
}
