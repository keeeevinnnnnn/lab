import { SCENE_LOADING_STEPS } from "./constants"

/** 三次貝茲曲線的四個數字 */
type Curve = readonly [number, number, number, number]

/** 進度條補滿的那一刻（ms）：最後一步推到 100，再加上填充自己的 0.2 秒 */
const FULL_AT_MS = SCENE_LOADING_STEPS[SCENE_LOADING_STEPS.length - 1].at + 200
/** 當天再進來：補滿之後的時間全部乘這個數 */
const AGAIN_PACE = 0.5

/** 進度條拉成一條線：補滿後多久開始、拉多久（ms） */
const STRETCH = { at: 40, lasts: 180 }
/** 載入的兩行字跟拉線同時開始收，多久收完（ms） */
const TEXT_OUT_MS = 120
/** 紙在補滿後多久開始攤（ms），線快拉完的時候 */
const FOLD_AT_MS = 180
/** 主要那一面攤平要多久（ms） */
const FOLD_MAIN_MS = 400
/** 離主要那一面每遠一面，晚多久開始（ms） */
const FOLD_LATER_MS = 40
/** 離主要那一面每遠一面，多攤多久（ms） */
const FOLD_LONGER_MS = 60

/** 急著往下捲的人：剩下的用幾倍速播完 */
const HURRY_RATE = 3
/** 減少動態：載入畫面淡掉的時長（ms） */
const REDUCED_FADE_MS = 160

/** 拉成一條線的曲線 */
const STRETCH_EASE = "cubic-bezier(0.5, 0, 0.2, 1)"
/** 主要那一面的曲線 */
const MAIN_CURVE: Curve = [0.2, 0, 0.1, 1]
/** 其他面的曲線 */
const FACE_CURVE: Curve = [0.35, 0, 0.35, 1]

/** 眼睛離紙多遠，設計稿 px，越小越立體 */
const DEPTH = 1400
/** 紙的最上面多留一截，設計稿 px，把載入畫面早一點頂出去 */
const SPARE = 32
/** 第一屏往下多摺幾成畫面高，攤到一半就捲動時紙還是連著的 */
const EXTRA = 0.35
/** 上緣往後倒的面，立起來時多暗：朝上，迎著光 */
const DARK_UP = 0.35
/** 上緣往前倒的面，立起來時多暗：朝下，背著光 */
const DARK_DOWN = 0.6
/** 一段動作切成幾格 */
const FRAMES = 48

/** 吉祥物：線拉開時蹲下 → 紙彈開時跳起來 → 落回原位 */
const MASCOT_HOP: Keyframe[] = [
  { transform: "none", easing: "ease-out" },
  {
    transform: "scale(1.07, 0.86)",
    offset: 0.28,
    easing: "cubic-bezier(0.2, 0.7, 0.4, 1)",
  },
  {
    transform: "translateY(-22%) scale(0.96, 1.08)",
    offset: 0.6,
    easing: "ease-in-out",
  },
  { transform: "none" },
]
/** 吉祥物蹲下到落回原位（ms） */
const MASCOT_HOP_MS = 600

/** 頂一下回來，放大到幾倍 */
export const getBump = (scale: number): Keyframe[] => [
  { transform: "scale(1)", easing: "ease-out" },
  { transform: `scale(${scale})`, offset: 0.35, easing: "ease-in-out" },
  { transform: "scale(1)" },
]
/** 提醒能領多少：待領看板攤平後多久開始（ms）、畫面、時長（ms） */
const AMOUNT_CUE = { later: 100, frames: getBump(1.25), lasts: 320 }
/** 提醒按一鍵領取：待領看板攤平後多久開始（ms）、畫面、時長（ms） */
const CLAIM_CUE = { later: 320, frames: getBump(1.08), lasts: 420 }
/** 提醒到一半不用了，縮回原本大小的時長（ms） */
const CUE_BACK_MS = 120

/** 收在兩個數之間 */
const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value))

/** 三次貝茲曲線：給時間找進度 */
const readCurve = ([x1, y1, x2, y2]: Curve, time: number) => {
  const point = (first: number, second: number, u: number) =>
    3 * (1 - u) ** 2 * u * first + 3 * (1 - u) * u ** 2 * second + u ** 3
  let low = 0
  let high = 1
  for (let step = 0; step < 24; step++) {
    const middle = (low + high) / 2
    if (point(x1, x2, middle) < time) low = middle
    else high = middle
  }
  return point(y1, y2, low)
}

/** 系統開了減少動態 */
export const isReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * 不用再提醒能領多少、按哪裡：還沒放大的不放大，放大到一半的縮回來。
 * 用在載入接整頁進場卡，按下領取的那一刻（SceneEnterDemo）
 */
export const stopSceneCues = (phone: HTMLElement) =>
  phone
    .querySelectorAll(".sceneEnterDemo-cueAmount, .sceneEnterDemo-cue")
    .forEach((el) => {
      const cues = el.getAnimations()
      if (!cues.length) return
      const { transform } = getComputedStyle(el)
      cues.forEach((cue) => cue.cancel())
      el.animate([{ transform }, { transform: "none" }], {
        duration: CUE_BACK_MS,
        easing: "ease-out",
      })
    })

/** 一塊東西在手機畫面裡從哪到哪（px） */
type Span = { top: number; bottom: number }

type FoldStage = {
  /** 手機畫面 */
  phone: HTMLElement
  /** 進度條中心的高度，紙從這裡往上下攤開 */
  seam: number
  /** 從哪一刻開始攤（ms） */
  openAt: number
  /** 時間乘多少 */
  pace: number
  find: (selector: string, root?: HTMLElement) => HTMLElement[]
  getSpan: (el: HTMLElement) => Span
  play: (
    elements: HTMLElement[],
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
  ) => void
}

/**
 * 攤開：頁面切成一條一條，像摺扇一樣摺在進度條裡，從主要那一面往上下攤平。
 *
 * 軸是主要那一面離進度條最近的一點：這一點幾乎不動，讀得到之後位置就不再變。
 * 每離主要那一面遠一面，晚一點開始、多攤一點時間；相鄰兩面往相反的方向倒。
 * 載入畫面的上下兩半貼著紙的邊緣，被攤開的紙頂出畫面。
 * 最上面那一面多留一截：快攤平時紙走得慢，有這一截才不會在頂端留一道邊。
 * 主視覺的圖撐高到蓋滿這一截，攤平時剛好回到原本的高度
 *
 * 回傳全部攤平的那一刻（ms）
 */
const playFold = ({
  phone,
  seam,
  openAt,
  pace,
  find,
  getSpan,
  play,
}: FoldStage) => {
  /** 設計稿 1px 在畫面上多大 */
  const unit = phone.offsetWidth / 390
  const depth = DEPTH * unit
  const spare = SPARE * unit
  const allFaces = find("[data-face]")
  /** 這個高度以上才摺，其餘接在紙的下緣跟著走 */
  const foldTo = phone.offsetHeight * (1 + EXTRA)
  const faces = allFaces.filter((el) => getSpan(el).top < foldTo)
  const spans = faces.map(getSpan)
  spans[0].top -= spare
  const heights = spans.map(({ top, bottom }) => bottom - top)
  const main = Math.max(
    faces.findIndex((el) => el.dataset.face === "main"),
    0,
  )
  const pivot = clamp(seam, spans[main].top, spans[main].bottom)
  /** 軸在主要那一面的幾成高 */
  const share = (pivot - spans[main].top) / heights[main]
  /** 主要那一面往哪邊倒：離軸遠的那一頭往後，1 是上緣往後，-1 是下緣往後 */
  const lean = share > 0.5 ? 1 : -1
  /** 離主要那一面幾面 */
  const far = faces.map((_, i) => Math.abs(i - main))
  /** 各面往哪邊倒，相鄰兩面相反 */
  const leans = far.map((steps) => (steps % 2 ? -lean : lean))
  /** 第一屏裡離得最遠的是幾面，再下面的跟它同時 */
  const farthest = Math.max(
    ...far.filter((_, i) => spans[i].top < phone.offsetHeight),
  )
  /** 各面從哪一刻開始攤、攤多久 */
  const beats = far.map((steps) => {
    const count = Math.min(steps, farthest)
    return {
      at: FOLD_LATER_MS * count,
      lasts: FOLD_MAIN_MS + FOLD_LONGER_MS * count,
    }
  })
  /** 全部攤平要多久 */
  const total = Math.max(...beats.map(({ at, lasts }) => at + lasts))

  const faceFrames: Keyframe[][] = faces.map(() => [])
  const shadeFrames: Keyframe[][] = faces.map(() => [])
  const restFrames: Keyframe[] = []
  const bannerFrames: Keyframe[] = []
  const topFrames: Keyframe[] = []
  const bottomFrames: Keyframe[] = []

  for (let frame = 0; frame <= FRAMES; frame++) {
    const offset = frame / FRAMES
    const now = total * offset
    /** 各面攤開幾成 */
    const opens = beats.map(({ at, lasts }, i) =>
      readCurve(
        i === main ? MAIN_CURVE : FACE_CURVE,
        clamp((now - at) / lasts),
      ),
    )
    const angles = opens.map((open, i) => (Math.PI / 2) * (1 - open) * leans[i])
    /** 各面從正面看剩多高、往前後佔多深 */
    const flats = heights.map((height, i) => height * Math.cos(angles[i]))
    const deeps = heights.map((height, i) => height * Math.sin(angles[i]))

    /** 每一條摺線的位置：第 i 條是第 i 面的上緣，最後一條是最下面那一面的下緣 */
    const creases = [...heights, 0].map(() => ({ y: 0, z: 0 }))
    creases[main] = {
      y: seam + (pivot - seam) * opens[main] - flats[main] * share,
      z: -deeps[main] * share,
    }
    for (let i = main - 1; i >= 0; i--) {
      creases[i] = {
        y: creases[i + 1].y - flats[i],
        z: creases[i + 1].z - deeps[i],
      }
    }
    for (let i = main; i < heights.length; i++) {
      creases[i + 1] = {
        y: creases[i].y + flats[i],
        z: creases[i].z + deeps[i],
      }
    }
    /** 紙要一直蓋住進度條：上面或下面還沒展開到填得滿時，整張先少移這麼多 */
    const slack =
      Math.max(0, Math.min(...creases.map(({ y }) => y - seam))) +
      Math.min(0, Math.max(...creases.map(({ y }) => y - seam)))
    creases.forEach((crease) => {
      crease.y -= slack
    })
    /** 每一條摺線在畫面上離進度條多遠，最外面的就是紙的邊緣 */
    const edges = creases.map(({ y, z }) => ((y - seam) * depth) / (depth - z))

    faces.forEach((_, i) => {
      const { y, z } = creases[i]
      faceFrames[i].push({
        offset,
        // 下緣跑到上緣之上 → 這一面還背對著眼睛，被前一面擋住，不畫
        opacity: edges[i + 1] > edges[i] ? 1 : 0,
        transform: `perspective(${depth}px) translate3d(0, ${(y - seam).toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${angles[i].toFixed(4)}rad) translateY(${(seam - spans[i].top).toFixed(2)}px)`,
      })
      shadeFrames[i].push({
        offset,
        opacity:
          (leans[i] > 0 ? DARK_UP : DARK_DOWN) * Math.abs(Math.sin(angles[i])),
      })
    })
    /** 紙的上緣與下緣離進度條多遠 */
    const paperTop = Math.min(0, ...edges)
    const paperBottom = Math.max(0, ...edges)
    topFrames.push({
      offset,
      transform: `translateY(${paperTop.toFixed(2)}px)`,
    })
    bottomFrames.push({
      offset,
      transform: `translateY(${paperBottom.toFixed(2)}px)`,
    })
    restFrames.push({
      offset,
      transform: `translateY(${(seam + paperBottom - spans[spans.length - 1].bottom).toFixed(2)}px)`,
    })
    /** 往後倒的地方看起來比較窄，主視覺放寬到剛好補滿 */
    const widen = Math.max(...creases.map(({ z }) => 1 - z / depth))
    /** 最上面那一面要延伸多遠才碰得到畫面頂端，太斜的時候永遠碰不到 */
    const reach = flats[0] * depth - seam * deeps[0]
    /** 最上面那一面露在畫面裡的有幾成高 */
    const shown =
      reach > 0
        ? clamp((creases[1].y * depth - seam * creases[1].z) / reach)
        : 1
    /** 主視覺撐高到蓋滿露出來的部分 */
    const stretch = Math.max(1, (shown * heights[0]) / (heights[0] - spare))
    bannerFrames.push({
      offset,
      transform: `scale(${widen.toFixed(4)}, ${stretch.toFixed(4)})`,
    })
  }

  const timing: KeyframeAnimationOptions = {
    duration: total * pace,
    delay: openAt,
    fill: "backwards",
  }
  allFaces.forEach((face) => {
    const { top } = getSpan(face)
    face.style.setProperty("--face-top", `${top}px`)
    face.style.setProperty("--face-seam", `${seam - top}px`)
  })
  faces[0].style.setProperty("--face-spare", `${spare}px`)
  faces.forEach((face, i) => {
    const shades = find(".sceneEnterDemo-shade", face)
    shades.forEach((shade) =>
      shade.style.setProperty(
        "--shade-to",
        leans[i] > 0 ? "to bottom" : "to top",
      ),
    )
    play([face], faceFrames[i], timing)
    play(shades, shadeFrames[i], timing)
  })
  play(allFaces.slice(faces.length), restFrames, timing)
  play(find(".sceneEnterDemo-banner"), bannerFrames, timing)
  play(find(".loading-half--top"), topFrames, { ...timing, fill: "both" })
  play(find(".loading-half--bottom"), bottomFrames, { ...timing, fill: "both" })
  // 紙邊的那條線：攤到一半淡掉
  play(find(".loading-track"), [{ opacity: 1 }, { opacity: 0 }], {
    duration: total * pace * 0.3,
    delay: openAt + total * pace * 0.3,
    fill: "both",
  })

  return openAt + total * pace
}

type SceneEnterOptions = {
  /** 當天再進來 */
  isAgain: boolean
  /** 用幾倍速播，載入那段照常 */
  rate: number
  /** 載入畫面可以卸下了 */
  onDone: () => void
}

/**
 * 載入畫面接到整頁，回傳收掉這一次播放的函數。
 * 用在載入接整頁進場卡（SceneEnterDemo）
 *
 * 進度條補滿 → 拉成橫貫畫面的一條線、換成活動的邊框色 → 頁面從線上攤開 → 有得領就提醒一次。
 * 載入畫面擋住的地方點不到，露出來就點得到。
 * 補滿之後隨時捲得動，一捲動，剩下的加速播完。
 * 減少動態：補滿後載入畫面直接淡掉
 */
export const playSceneEnter = (
  phone: HTMLElement,
  { isAgain, rate, onDone }: SceneEnterOptions,
): (() => void) => {
  const find = (selector: string, root = phone) => [
    ...root.querySelectorAll<HTMLElement>(selector),
  ]
  const [scroller] = find(".sceneEnterDemo-scroller")
  const [track] = find(".loading-track")
  if (!scroller || !track) return () => {}
  scroller.scrollTop = 0

  const animations: Animation[] = []
  /** 掛一段動畫；慢放時先往前撥，補滿的那一刻才跟載入對得上 */
  const start = (
    el: HTMLElement,
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
  ) => {
    const animation = el.animate(frames, timing)
    if (rate !== 1) {
      animation.playbackRate = rate
      animation.currentTime = FULL_AT_MS * (1 - rate)
    }
    animations.push(animation)
    return animation
  }
  const play: FoldStage["play"] = (elements, frames, timing) =>
    elements.forEach((el) => start(el, frames, timing))
  /** 收掉手勢監聽用 */
  const gestures = new AbortController()
  /** 走到這一刻就收工 */
  const finishAt = (at: number) => {
    start(phone, [], { duration: at }).onfinish = () => {
      gestures.abort()
      onDone()
    }
  }

  const startedAt = performance.now()
  /** 補滿之後一捲動 → 剩下的加速播完；還在載入時不理，回傳補滿了沒 */
  const hurry = () => {
    const isFull = performance.now() - startedAt >= FULL_AT_MS
    // 慢放時播完的不能碰，改它的速度會被倒回開頭
    if (isFull)
      animations
        .filter(({ playState }) => playState !== "finished")
        .forEach((item) => item.updatePlaybackRate(HURRY_RATE * rate))
    return isFull
  }
  /** 滾輪只捲手機裡的頁，載入畫面擋著的地方也捲得到底下 */
  const handleWheel = (event: WheelEvent) => {
    const isFull = hurry()
    const isOnPage =
      event.target instanceof Node && scroller.contains(event.target)
    if (isFull && isOnPage) return
    event.preventDefault()
    if (isFull) scroller.scrollTop += event.deltaY
  }
  phone.addEventListener("wheel", handleWheel, {
    passive: false,
    signal: gestures.signal,
  })
  phone.addEventListener("touchmove", hurry, {
    passive: true,
    signal: gestures.signal,
  })
  const stop = () => {
    gestures.abort()
    animations.forEach((animation) => animation.cancel())
  }

  if (isReducedMotion()) {
    play(find(".loading-screen"), [{ opacity: 1 }, { opacity: 0 }], {
      duration: REDUCED_FADE_MS,
      delay: FULL_AT_MS,
      fill: "both",
    })
    finishAt(FULL_AT_MS + REDUCED_FADE_MS)
    return stop
  }

  /** 展示區可能被整塊放大，畫面上量到的長度換回元素自己的 px */
  const base = phone.getBoundingClientRect()
  const ratio = phone.offsetWidth / base.width
  const getSpan = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect()
    return {
      top: (rect.top - base.top) * ratio,
      bottom: (rect.bottom - base.top) * ratio,
    }
  }

  const { top, bottom } = getSpan(track)
  const pace = isAgain ? AGAIN_PACE : 1
  /** 補滿後的第幾毫秒，換成動畫的延遲 */
  const after = (ms: number) => FULL_AT_MS + ms * pace

  /** 進度條拉成一條線的那段時間 */
  const stretching: KeyframeAnimationOptions = {
    duration: STRETCH.lasts * pace,
    delay: after(STRETCH.at),
    easing: STRETCH_EASE,
    fill: "both",
  }
  const wide = (phone.offsetWidth / track.offsetWidth) * 1.02
  play(
    find(".loading-track"),
    [{ transform: "none" }, { transform: `scale(${wide}, 0.5)` }],
    stretching,
  )
  // 活動的邊框色從中間往兩邊蓋過去
  play(
    find(".loading-edge"),
    [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    stretching,
  )
  // 蓋滿就把藍色那條收掉：留在底下，Safari 會把它畫到邊框色上面
  play(find(".loading-fill"), [{ opacity: 1 }, { opacity: 0 }], {
    duration: 1,
    delay: after(STRETCH.at + STRETCH.lasts),
    fill: "both",
  })
  // 載入的兩行字收掉
  play(
    find(".loading-percent, .loading-text"),
    [{ opacity: 1 }, { opacity: 0 }],
    {
      duration: TEXT_OUT_MS * pace,
      delay: after(STRETCH.at),
      easing: "ease-out",
      fill: "both",
    },
  )
  play(find(".loading-mascot"), MASCOT_HOP, {
    duration: MASCOT_HOP_MS * pace,
    delay: after(STRETCH.at),
  })

  finishAt(
    playFold({
      phone,
      seam: (top + bottom) / 2,
      openAt: after(FOLD_AT_MS),
      pace,
      find,
      getSpan,
      play,
    }),
  )

  // 有得領：待領看板攤平 → 能領多少先頂一下 → 換按鈕頂一下
  const flatAt = after(FOLD_AT_MS + FOLD_MAIN_MS)
  play(find(".sceneEnterDemo-cueAmount"), AMOUNT_CUE.frames, {
    duration: AMOUNT_CUE.lasts,
    delay: flatAt + AMOUNT_CUE.later,
  })
  play(find(".sceneEnterDemo-cue"), CLAIM_CUE.frames, {
    duration: CLAIM_CUE.lasts,
    delay: flatAt + CLAIM_CUE.later,
  })

  return stop
}
