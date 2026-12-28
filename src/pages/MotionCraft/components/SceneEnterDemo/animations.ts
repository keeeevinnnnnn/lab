import { getBump, isReducedMotion } from "./enter"
import type { TargetAndTransition } from "framer-motion"

/** 按鈕滑過微放大 */
export const SCENE_BTN_HOVER: TargetAndTransition = {
  scale: 1.04,
  transition: { duration: 0.2, ease: "easeOut" },
}

/** 按鈕按下往內縮 */
export const SCENE_BTN_TAP: TargetAndTransition = { scale: 0.94 }

/** 一枚從按鈕飛到今日金額的時長（ms） */
const CLAIM_FLY_MS = 430
/** 前後兩枚差多久（ms） */
const CLAIM_STAGGER_MS = 45
/** 散開時離起點多高、一高一低再差多少，設計稿 px */
const CLAIM_POP = { up: 53, step: 27 }
/** 飛進金額那一段的曲線 */
const CLAIM_INTO_EASE = "cubic-bezier(0.45, 0.1, 0.8, 0.6)"

/** 第一枚到了，今日金額頂一下：畫面與時長（ms） */
const AMOUNT_HIT = { frames: getBump(1.24), lasts: 380 }
/** 最後一枚到了，金幣堆接住：畫面與時長（ms） */
const ICON_CATCH = { frames: getBump(1.06), lasts: 240 }

/** 這次多了多少：浮出來 → 停住 → 淡掉；上一筆還浮著時就停在原地換數字 */
const getGainFrames = (isShown: boolean): Keyframe[] => [
  {
    opacity: isShown ? 1 : 0,
    transform: isShown ? "none" : "translateY(1.2em)",
    easing: "cubic-bezier(0.215, 0.61, 0.355, 1)",
  },
  { opacity: 1, transform: "none", offset: 0.15 },
  { opacity: 1, transform: "none", offset: 0.82, easing: "ease-in" },
  { opacity: 0, transform: "none" },
]
/** 這次多了多少，從浮出來到淡掉的時長（ms） */
const GAIN_MS = 1300

/** 頂端的今日金額：滑下來 → 停著收錢 → 收回去，總長（ms） */
const TODAY_BAR_MS = 1600
/** 頂端的今日金額，滑下來佔總長幾成 */
const TODAY_BAR_IN = 0.13
/** 頂端的今日金額，走到總長幾成開始收回去 */
const TODAY_BAR_OUT = 0.9

/** 頂端的今日金額：從現在的位置滑到定位，已經停好的就不再滑一次 */
const getTodayBarFrames = (from: string): Keyframe[] => [
  {
    opacity: 1,
    transform: from,
    easing: "cubic-bezier(0.215, 0.61, 0.355, 1)",
  },
  { opacity: 1, transform: "none", offset: TODAY_BAR_IN },
  { opacity: 1, transform: "none", offset: TODAY_BAR_OUT, easing: "ease-in" },
  { opacity: 1, transform: "translateY(-130%)" },
]

/** 減少動態：直接出現 → 停住 → 直接消失 */
const STILL_FRAMES: Keyframe[] = [
  { opacity: 1, transform: "none" },
  { opacity: 1, transform: "none" },
]

type SceneClaimOptions = {
  /** 錢從哪裡飛出來 */
  from: HTMLElement
  /** 飛幾枚 */
  count: number
  /** 用幾倍速播 */
  rate: number
  /** 第幾枚飛走了，從 0 開始 */
  onLeave: (index: number) => void
  /** 第幾枚到了，從 0 開始；上一筆的金額是不是還浮著 */
  onArrive: (index: number, isStacked: boolean) => void
}

/**
 * 領取：錢往上散開 → 一枚接一枚飛進今日金額 → 金額頂一下、上面浮出這次多了多少 → 左邊的金幣堆接住最後一枚。
 * 用在載入接整頁進場卡（SceneEnterDemo）
 *
 * 看板的今日金額不在畫面上時，今日金額改從頂端滑下來，看得到結果再收回去：
 * - 看板捲走後才按領取：錢直接飛進頂端那條
 * - 按了領取馬上往下捲：看板一離開畫面，頂端那條就接手，還在飛的錢改飛過去
 * - 看板捲回來：錢都到了就收掉頂端那條，不讓兩個今日金額並排
 *
 * 減少動態：錢不飛，數字直接換，多了多少照樣停一下。
 * 回傳收掉這一次的函數，收掉就不會再叫 onLeave 與 onArrive
 */
export const playSceneClaim = (
  phone: HTMLElement,
  { from, count, rate, onLeave, onArrive }: SceneClaimOptions,
): (() => void) => {
  const find = (name: string) =>
    phone.querySelector<HTMLElement>(`.scenePhone-${name}`)
  const scroller = find("scroller")
  const flyLayer = find("flyLayer")
  const template = find("fly")
  const board = find("today")
  const icon = find("pile")
  const bar = find("todayBar")
  const barAmount = find("todayBarAmount")
  if (!scroller || !flyLayer || !template) return () => {}
  if (!board || !icon || !bar || !barAmount) return () => {}

  const isStill = isReducedMotion()
  const animations: Animation[] = []
  /** 照這次的速度掛一段動畫 */
  const start = (
    el: Element,
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
  ) => {
    const animation = el.animate(frames, timing)
    animation.playbackRate = rate
    animations.push(animation)
    return animation
  }
  const play = (el: Element, frames: Keyframe[], duration: number) =>
    start(el, isStill ? STILL_FRAMES : frames, { duration })

  /** 一塊東西停好之後的中心，相對手機畫面、還沒扣掉捲動；進場途中量到的也是最後的位置 */
  const getCenter = (el: HTMLElement) => {
    let x = el.offsetWidth / 2
    let y = el.offsetHeight / 2
    let node: Element | null = el
    while (node instanceof HTMLElement && node !== phone) {
      x += node.offsetLeft
      y += node.offsetTop
      node = node.offsetParent
    }
    return { x, y }
  }
  const boardCenter = getCenter(board)
  /** 看板的今日金額連同浮在它上面的字，再往上捲就看不到 */
  const boardTop = boardCenter.y - board.offsetHeight * 1.5
  /** 看板的今日金額捲出畫面了 */
  const isBoardGone = () => boardTop < scroller.scrollTop

  const gains = [...phone.querySelectorAll(".scenePhone-gain")]
  /** 上一筆多了多少還浮著 */
  const isGainShown = () => gains.some((el) => el.getAnimations().length > 0)
  /** 浮出這次多了多少，看板與頂端那條同時 */
  const showGain = (duration: number) => {
    const frames = getGainFrames(isGainShown())
    gains.forEach((el) => {
      el.getAnimations().forEach((animation) => animation.cancel())
      play(el, frames, duration)
    })
  }
  /** 頂端那條滑下來；正在滑就讓它滑完，已經停著就重新算停多久 */
  const showBar = () => {
    const [running] = bar.getAnimations()
    const slideMs = TODAY_BAR_MS * TODAY_BAR_IN
    if (running && Number(running.currentTime) < slideMs) return
    const from = running ? getComputedStyle(bar).transform : "translateY(-130%)"
    running?.cancel()
    play(bar, getTodayBarFrames(from), TODAY_BAR_MS)
  }
  /** 看板在畫面上、也沒有錢要飛過去了 → 頂端那條收回去 */
  const closeBar = () => {
    const [shown] = bar.getAnimations()
    const isAwaited = phone.querySelector(":scope > .scenePhone-fly")
    if (!shown || isAwaited || isBoardGone()) return
    shown.currentTime = Math.max(
      Number(shown.currentTime),
      TODAY_BAR_MS * TODAY_BAR_OUT,
    )
  }

  /** 第一枚到了 */
  let isArrived = false
  /** 一枚到了 → 今日金額加一份；第一枚頂一下金額、浮出多了多少，最後一枚由圖示接住 */
  const arrive = (index: number) => {
    onArrive(index, isGainShown())
    if (index === count - 1) {
      play(icon, ICON_CATCH.frames, ICON_CATCH.lasts)
      closeBar()
    }
    if (index) return
    isArrived = true
    const amount = isBoardGone() ? barAmount : board
    play(amount, AMOUNT_HIT.frames, AMOUNT_HIT.lasts)
    showGain(GAIN_MS)
  }

  /** 按下去的時候看板就不在畫面上 */
  const isToBar = isBoardGone()
  /** 飛進看板的跟著頁面捲，飛進頂端那條的不跟著捲 */
  const layer = isToBar ? phone : flyLayer
  const base = getCenter(from)
  if (isToBar) base.y -= scroller.scrollTop
  const end = isToBar ? getCenter(barAmount) : boardCenter
  /** 還在飛的錢：第幾枚 → 這一枚與它的動畫 */
  const flying = new Map<number, { fly: HTMLElement; flight: Animation }>()
  /** 一枚照這幾格飛到底 → 到了 */
  const send = (
    index: number,
    fly: HTMLElement,
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
  ) => {
    const flight = start(fly, frames, timing)
    flying.set(index, { fly, flight })
    flight.onfinish = () => {
      flying.delete(index)
      fly.remove()
      arrive(index)
    }
  }
  /** 還在飛的錢從畫面上現在的位置改飛進頂端那條，等它滑下來才到 */
  const redirect = () => {
    const to = getCenter(barAmount)
    /** 頂端那條滑下來要多久 */
    const slideMs = TODAY_BAR_MS * TODAY_BAR_IN
    const rest = [...flying]
    rest.forEach(([index, { fly, flight }], rank) => {
      const passed = Number(flight.currentTime)
      /** 還沒輪到它飛 → 從起點出發 */
      const isWaiting = passed < index * CLAIM_STAGGER_MS
      const now = new DOMMatrix(getComputedStyle(fly).transform)
      const x = isWaiting ? base.x : now.e
      const y = (isWaiting ? base.y : now.f) - scroller.scrollTop
      const scale = isWaiting ? 0.5 : now.a
      flight.cancel()
      phone.append(fly)
      send(
        index,
        fly,
        [
          {
            opacity: 1,
            transform: `translate(${x}px, ${y}px) scale(${scale})`,
            easing: CLAIM_INTO_EASE,
          },
          {
            opacity: 1,
            transform: `translate(${to.x}px, ${to.y}px) scale(0.75)`,
          },
        ],
        {
          duration: Math.max(
            CLAIM_FLY_MS + index * CLAIM_STAGGER_MS - passed,
            slideMs + rank * CLAIM_STAGGER_MS,
          ),
        },
      )
    })
  }

  /** 不用再盯著捲動 */
  const watching = new AbortController()
  /** 看板離開畫面時，頂端那條要不要接手 */
  let canTakeOver = !isToBar
  /** 看板一離開畫面 → 頂端那條接手，已經浮出來的金額跟著重新停一下；看板回來 → 收掉 */
  const handleScroll = () => {
    if (!isBoardGone()) return closeBar()
    if (!canTakeOver) return
    canTakeOver = false
    showBar()
    redirect()
    if (isArrived) showGain(TODAY_BAR_MS)
  }
  if (isToBar) showBar()
  scroller.addEventListener("scroll", handleScroll, {
    passive: true,
    signal: watching.signal,
  })
  // 多了多少淡掉之後，捲走就不用再接 → 頂端那條也收完，就不用再盯
  start(phone, [], { duration: CLAIM_FLY_MS + GAIN_MS }).onfinish = () => {
    canTakeOver = false
    start(phone, [], { duration: TODAY_BAR_MS }).onfinish = () =>
      watching.abort()
  }

  /** 設計稿 1px 在畫面上多大 */
  const unit = phone.offsetWidth / 390
  /** 散開時一枚佔多寬，數量多就靠緊一點 */
  const gap = (count > 3 ? 31 : 48) * unit
  const half = (count - 1) / 2
  /** 散開的中心，靠邊時往裡讓，不被畫面邊緣切到 */
  const edge = half * gap + 32 * unit
  const spreadX = Math.max(edge, Math.min(base.x, layer.offsetWidth - edge))
  const order = Array.from({ length: count }, (_, index) => index)

  if (isStill)
    order.forEach((index) => {
      onLeave(index)
      arrive(index)
    })
  else
    order.forEach((index) => {
      /** 輪到這一枚飛的那一刻 */
      const leaveAt = index * CLAIM_STAGGER_MS
      start(phone, [], { duration: leaveAt }).onfinish = () => onLeave(index)
      const fly = template.cloneNode(true) as HTMLElement
      layer.append(fly)
      /** 散開的位置：左右攤開、一高一低，彼此不疊在一起 */
      const popX = spreadX + (index - half) * gap
      const popY = base.y - (CLAIM_POP.up + (index % 2) * CLAIM_POP.step) * unit
      send(
        index,
        fly,
        [
          {
            opacity: 1,
            transform: `translate(${base.x}px, ${base.y}px) scale(0.5)`,
            easing: "cubic-bezier(0.2, 0.8, 0.4, 1)",
          },
          {
            opacity: 1,
            transform: `translate(${popX}px, ${popY}px) scale(1.15)`,
            offset: 0.34,
            easing: CLAIM_INTO_EASE,
          },
          {
            opacity: 1,
            transform: `translate(${end.x}px, ${end.y}px) scale(0.75)`,
          },
        ],
        { duration: CLAIM_FLY_MS, delay: leaveAt },
      )
    })

  return () => {
    watching.abort()
    animations.forEach((animation) => animation.cancel())
    flying.forEach(({ fly }) => fly.remove())
  }
}
