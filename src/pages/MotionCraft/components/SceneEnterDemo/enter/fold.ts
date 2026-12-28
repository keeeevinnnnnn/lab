import { getFoldBeat, getRiseBeat, readFold, RISE, type SceneWay } from "./ways"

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
/** 每隔幾毫秒算一格 */
const FRAME_MS = 1000 / 60

/** 收在兩個數之間 */
const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value))

/** 掛一段動畫 */
export type ScenePlay = (
  elements: HTMLElement[],
  frames: Keyframe[],
  timing: KeyframeAnimationOptions,
) => void

type FoldStage = {
  /** 手機畫面 */
  phone: HTMLElement
  way: SceneWay
  /** 從哪一刻開始攤（ms） */
  openAt: number
  find: (selector: string, root?: HTMLElement) => HTMLElement[]
  play: ScenePlay
}

/**
 * 攤開：頁面切成一條一條，像摺扇一樣摺在進度條裡，從主要那一面往上下攤平。
 *
 * 軸是主要那一面離進度條最近的一點：這一點幾乎不動，讀得到之後位置就不再變。
 * 每離主要那一面遠一面，晚一點開始、多攤一點時間；相鄰兩面往相反的方向倒。
 * 載入畫面的上下兩半貼著紙的邊緣，被攤開的紙頂出畫面。
 * 最上面那一面多留一截：快攤平時紙走得慢，有這一截才不會在頂端留一道邊。
 * 主視覺的圖撐高到蓋滿這一截，攤平時剛好回到原本的高度。
 *
 * 立體書：每一面攤到一半，上面的東西才從躺著立起來，過頭一點再站正。
 *
 * 回傳全部停下來的那一刻（ms）
 */
export const playFold = ({ phone, way, openAt, find, play }: FoldStage) => {
  /** 展示區可能被整塊放大，畫面上量到的長度換回元素自己的 px */
  const base = phone.getBoundingClientRect()
  const ratio = phone.offsetWidth / base.width
  /** 一塊東西在手機畫面裡從哪到哪（px） */
  const getSpan = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect()
    return {
      top: (rect.top - base.top) * ratio,
      bottom: (rect.bottom - base.top) * ratio,
    }
  }
  const [track] = find(".loading-track").map(getSpan)
  /** 進度條中心的高度，紙從這裡往上下攤開 */
  const seam = (track.top + track.bottom) / 2
  /** 設計稿 1px 在畫面上多大 */
  const unit = phone.offsetWidth / 390
  const depth = DEPTH * unit
  const spare = SPARE * unit
  const allFaces = find("[data-face]")
  const allSpans = allFaces.map(getSpan)
  /** 這個高度以上才摺，其餘接在紙的下緣跟著走 */
  const foldTo = phone.offsetHeight * (1 + EXTRA)
  const faces = allFaces.filter((_, i) => allSpans[i].top < foldTo)
  const spans = allSpans.slice(0, faces.length).map((span) => ({ ...span }))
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
  /** 各面算離幾面，超過第一屏的都一樣 */
  const steps = far.map((count) => Math.min(count, farthest))
  /** 各面什麼時候攤 */
  const beats = steps.map((count) => getFoldBeat(way, count))
  /** 全部停下來要多久 */
  const total = Math.max(...beats.map(({ at, lasts }) => at + lasts))
  const count = Math.ceil(total / FRAME_MS)

  const faceFrames: Keyframe[][] = faces.map(() => [])
  const shadeFrames: Keyframe[][] = faces.map(() => [])
  const restFrames: Keyframe[] = []
  const bannerFrames: Keyframe[] = []
  const topFrames: Keyframe[] = []
  const bottomFrames: Keyframe[] = []

  for (let frame = 0; frame <= count; frame++) {
    const offset = frame / count
    const now = total * offset
    /** 各面攤開幾成，超過 1 是攤過頭 */
    const opens = beats.map((beat) => readFold(beat, now - beat.at))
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
    const widen = Math.max(1, ...creases.map(({ z }) => 1 - z / depth))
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
    duration: total,
    delay: openAt,
    fill: "backwards",
  }
  allFaces.forEach((face, i) => {
    const { top } = allSpans[i]
    face.style.setProperty("--face-top", `${top}px`)
    face.style.setProperty("--face-seam", `${seam - top}px`)
  })
  faces[0].style.setProperty("--face-spare", `${spare}px`)
  faces.forEach((face, i) => {
    const shades = find(".scenePhone-shade", face)
    shades.forEach((shade) =>
      shade.style.setProperty(
        "--shade-to",
        leans[i] > 0 ? "to bottom" : "to top",
      ),
    )
    play([face], faceFrames[i], timing)
    play(shades, shadeFrames[i], timing)
    if (way !== "popup") return
    const rise = getRiseBeat(steps[i])
    const lie = (angle: number) =>
      `perspective(${900 * unit}px) rotateX(${angle}deg)`
    play(
      find(".scenePhone-item", face),
      [
        { transform: lie(RISE.from), easing: RISE.easeUp },
        {
          transform: lie(RISE.over),
          offset: RISE.overAt,
          easing: RISE.easeBack,
        },
        { transform: lie(0) },
      ],
      {
        duration: rise.lasts,
        delay: openAt + rise.at,
        fill: "backwards",
      },
    )
  })
  play(allFaces.slice(faces.length), restFrames, timing)
  play(find(".scenePhone-footer"), restFrames, timing)
  play(find(".scenePhone-banner"), bannerFrames, timing)
  play(find(".loading-half--top"), topFrames, { ...timing, fill: "both" })
  play(find(".loading-half--bottom"), bottomFrames, { ...timing, fill: "both" })

  return openAt + total
}
