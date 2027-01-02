/**
 * 打開的那一塊怎麼變成現在這樣：
 * open → 剛打開，或收到一半又打開
 * close → 收起
 * swap → 同一列點了另一顆連結
 * in → 在裡面點了連結，往裡走一層
 * back → 返回上一層
 * all → 很長的內容全部打開
 */
export type PeekMove = "open" | "close" | "swap" | "in" | "back" | "all"

/** 打開的那一塊與底下每個元素，現在畫在畫面上的哪裡 */
export type PeekSpot = {
  /** 那一塊露到哪 */
  bottom: number
  /** 底下每個元素的頂端 */
  tops: Map<Element, number>
}

/** 一開始就很快、尾巴長的曲線 */
const PEEK_EASE = "cubic-bezier(0.32, 0.72, 0, 1)"

/** 每一種變化播多久（毫秒） */
const PEEK_MS: Record<PeekMove, number> = {
  open: 300,
  close: 220,
  swap: 240,
  in: 260,
  back: 260,
  all: 340,
}

const PEEK_FADE: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }]

/** 裡面的字怎麼出現：換內容淡入，往裡走從右邊推進來，返回從左邊推回來 */
const PEEK_BODY_ENTER: Partial<
  Record<PeekMove, { frames: Keyframe[]; ms: number }>
> = {
  open: { frames: PEEK_FADE, ms: 160 },
  swap: { frames: PEEK_FADE, ms: 160 },
  in: {
    frames: [
      { opacity: 0, transform: "translateX(28px)" },
      { opacity: 1, transform: "none" },
    ],
    ms: 220,
  },
  back: {
    frames: [
      { opacity: 0, transform: "translateX(-28px)" },
      { opacity: 1, transform: "none" },
    ],
    ms: 220,
  },
}

/** 尖角離面板左右兩端至少多遠 */
const PEEK_TIP_EDGE = 22
/** 整列都是連結時，尖角對著左邊這麼遠的地方 */
const PEEK_TIP_MAX = 60
/** 補上縮短那一段的底，跟面板的圓角疊多少 */
const PEEK_FILL_LAP = 16

/** 系統設定成減少動態效果 */
export const isPeekCalm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** 打開的那一塊放在表格裡時，外面還有一列 */
const getOuter = (box: HTMLElement) =>
  box.closest<HTMLElement>("tr.specPeek-tr") ?? box

/** 會被推開的元素：排在那一塊後面的，一層一層往外找到捲動容器 */
const getFollowers = (box: HTMLElement, main: HTMLElement) => {
  const found: Element[] = []
  let el: Element | null = box
  while (el && el !== main) {
    let next = el.nextElementSibling
    while (next) {
      found.push(next)
      next = next.nextElementSibling
    }
    el = el.parentElement
  }
  return found
}

/** 記下那一塊與底下每個元素現在畫在哪，播到一半的也照畫面上的算 */
export const readPeekSpot = (
  box: HTMLElement,
  main: HTMLElement,
): PeekSpot => ({
  bottom: box.getBoundingClientRect().bottom,
  tops: new Map(
    getFollowers(box, main).map((el) => [el, el.getBoundingClientRect().top]),
  ),
})

/** 那一塊收起來時，底下每個元素在哪 */
const readClosedSpot = (box: HTMLElement, main: HTMLElement): PeekSpot => {
  const outer = getOuter(box)
  const { scrollTop } = main
  const bottom = box.getBoundingClientRect().top
  outer.style.display = "none"
  const { tops } = readPeekSpot(box, main)
  outer.style.display = ""
  // 捲到最底時，藏起來會讓捲動位置跟著退
  main.scrollTop = scrollTop
  return { bottom, tops }
}

/** 尖角對準那顆連結，連結裡標出新字的對準新字；換一顆連結就滑過去 */
export const placePeekTip = (
  box: HTMLElement,
  link: HTMLElement,
  move?: PeekMove,
) => {
  const tip = box.querySelector<HTMLElement>(".specPeek-tip")
  if (!tip) return
  const view = box.getBoundingClientRect()
  const target = (link.querySelector("mark") ?? link).getBoundingClientRect()
  /** 整頁等比放大時，畫面上量到的距離要除回來 */
  const zoom = box.currentCSSZoom
  const middle =
    (target.left - view.left) / zoom +
    Math.min(target.width / zoom / 2, PEEK_TIP_MAX)
  const x = Math.max(
    PEEK_TIP_EDGE,
    Math.min(view.width / zoom - PEEK_TIP_EDGE, middle),
  )
  const from = tip.style.transform
  const to = `translateX(${x}px) rotate(45deg)`
  tip.style.transform = to
  if (move !== "swap" || !from || isPeekCalm()) return
  tip.animate([{ transform: from }, { transform: to }], {
    duration: PEEK_MS.swap,
    easing: PEEK_EASE,
  })
}

type PlayPeekOptions = {
  box: HTMLElement
  /** 規格內容的捲動容器 */
  main: HTMLElement
  /** 變化之前畫在哪，剛打開的沒有 */
  before: PeekSpot | null
  move: PeekMove
}

/**
 * 播一次變化，回傳全部的動畫，中途要換就全部 cancel。
 *
 * 只移動位置：底下的元素從原本的地方滑到新的地方，那一塊從上往下露出來。
 * 位置沒變的（右半的示意畫面）不動。
 *
 * 一次最多滑一個畫面高：很長的內容露到畫面外就停，剩下的看不到
 */
export const playPeek = ({ box, main, before, move }: PlayPeekOptions) => {
  const animations: Animation[] = []
  if (isPeekCalm()) return animations

  const isClosing = move === "close"
  const limit = main.clientHeight
  /** 整頁等比放大時，畫面上量到的距離要除回來 */
  const zoom = box.currentCSSZoom
  const viewBottom = main.getBoundingClientRect().bottom
  const rest = readPeekSpot(box, main)
  const closed = !before || isClosing ? readClosedSpot(box, main) : rest
  const start = before ?? closed
  const end = isClosing ? closed : rest

  /** 收起的要停在收好的樣子等人拿掉，其餘播完就放手 */
  const timing: KeyframeAnimationOptions = {
    duration: PEEK_MS[move],
    easing: PEEK_EASE,
    fill: isClosing ? "forwards" : "none",
  }
  const slide = (el: Element, from: number, to: number) => {
    if (!from && !to) return
    const top = Math.min(from, to)
    const frames = [from, to].map((y) => ({
      transform: `translateY(${Math.min(y, top + limit) / zoom}px)`,
    }))
    animations.push(el.animate(frames, timing))
  }

  // 底下的元素
  rest.tops.forEach((top, el) => {
    const from = (start.tops.get(el) ?? top) - top
    const to = (end.tops.get(el) ?? top) - top
    if (top + Math.min(from, to) < viewBottom) slide(el, from, to)
  })

  // 那一塊自己：外層往上收、裡面往下補，看起來是從上往下露出來
  const inner = box.firstElementChild
  const from = start.bottom - rest.bottom
  const to = end.bottom - rest.bottom
  if (from <= 0 && inner) {
    slide(box, from, to)
    const top = Math.min(from, to)
    animations.push(
      inner.animate(
        [from, to].map((y) => ({
          transform: `translateY(${-Math.min(y, top + limit) / zoom}px)`,
        })),
        timing,
      ),
    )
  }

  // 內容變短了：下面補一段底，跟著一起縮上來
  const fill = box.querySelector<HTMLElement>(".specPeek-fill")
  if (from > 0 && fill) {
    const height = Math.min(from, limit) / zoom + PEEK_FILL_LAP
    fill.style.height = `${height}px`
    box.dataset.filling = ""
    const animation = fill.animate(
      [
        { transform: "scaleY(1)" },
        { transform: `scaleY(${PEEK_FILL_LAP / height})` },
      ],
      timing,
    )
    const handleEnd = () => {
      fill.style.height = ""
      delete box.dataset.filling
    }
    animation.onfinish = handleEnd
    animation.oncancel = handleEnd
    animations.push(animation)
  }

  const enter = PEEK_BODY_ENTER[move]
  const body = box.querySelector(".specPeek-body")
  if (enter && body)
    animations.push(
      body.animate(enter.frames, { duration: enter.ms, easing: PEEK_EASE }),
    )

  return animations
}
