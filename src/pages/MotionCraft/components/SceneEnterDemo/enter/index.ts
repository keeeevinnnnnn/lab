import { SCENE_LOADING_STEPS } from "../constants"
import { findSceneBars, holdRestBars, playFirstBars } from "./bars"
import { playFold, type ScenePlay } from "./fold"
import { getFoldBeat, getRiseBeat, HERO_ZOOM, type SceneWay } from "./ways"
import { map, range } from "lodash"

/** 進度條補滿的那一刻（ms）：最後一步推到 100，再加上填充自己的 0.2 秒 */
const FULL_AT_MS = SCENE_LOADING_STEPS[SCENE_LOADING_STEPS.length - 1].at + 200

/** 進度條拉成一條線：補滿後多久開始、拉多久（ms） */
const STRETCH = { at: 40, lasts: 180 }
/** 載入的兩行字跟拉線同時開始收，多久收完（ms） */
const TEXT_OUT_MS = 120
/** 紙在補滿後多久開始攤（ms），線快拉完的時候 */
const FOLD_AT_MS = 180
/** 紙邊的那條線：開始攤之後多久開始淡、淡多久（ms） */
const EDGE_OUT = { later: 210, lasts: 210 }
/** 第一屏離主要那一面最遠的是幾面 */
const FARTHEST = 3

/** 急著往下捲的人：剩下的用幾倍速播完 */
const HURRY_RATE = 3
/** 減少動態：載入畫面淡掉的時長（ms） */
const REDUCED_FADE_MS = 160

/** 拉成一條線的曲線 */
const STRETCH_EASE = "cubic-bezier(0.5, 0, 0.2, 1)"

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
/** 能領多少從 0 往上跑，等那一條攤平才開始：補滿後多久開始、跑多久（ms） */
const AMOUNT_ROLL = { at: 520, lasts: 520 }
/** 今天領過多少從 0 往上跑，接在能領多少後面：補滿後多久開始、跑多久（ms） */
const TODAY_ROLL = { at: 800, lasts: 600 }
/** 提醒能領多少：畫面、時長（ms） */
const AMOUNT_CUE = { frames: getBump(1.25), lasts: 320 }
/** 提醒按一鍵領取：畫面、時長（ms） */
const CLAIM_CUE = { frames: getBump(1.08), lasts: 420 }
/** 兩個提醒在補滿後多久開始（ms）；原本那版的金額不跑，提醒得比較早 */
const getCueAt = (way: SceneWay) =>
  way === "now" ? { amount: 680, claim: 900 } : { amount: 940, claim: 1160 }
/** 提醒到一半不用了，縮回原本大小的時長（ms） */
const CUE_BACK_MS = 120

/** 重要的時刻，從補滿算起（ms） */
export const getSceneTimes = (way: SceneWay) => {
  const beats = range(FARTHEST + 1).map((step) =>
    way === "popup" ? getRiseBeat(step) : getFoldBeat(way, step),
  )
  const ends = beats.map(({ at, lasts }) => at + lasts)
  if (way === "hero") ends.push(HERO_ZOOM.lasts)
  const stillAt = FOLD_AT_MS + Math.max(...ends)
  const cueAt = getCueAt(way)
  return {
    openAt: FOLD_AT_MS,
    /** 能領的錢停好 */
    mainAt: FOLD_AT_MS + beats[0].at + beats[0].lasts,
    /** 整頁停好 */
    stillAt,
    /** 能領的金額從什麼時候跑到什麼時候 */
    amount:
      way === "now"
        ? undefined
        : { from: AMOUNT_ROLL.at, to: AMOUNT_ROLL.at + AMOUNT_ROLL.lasts },
    /** 能領的金額從什麼時候放大到什麼時候 */
    amountCue: { from: cueAt.amount, to: cueAt.amount + AMOUNT_CUE.lasts },
    /** 今日金額從什麼時候跑到什麼時候 */
    today:
      way === "now"
        ? undefined
        : { from: TODAY_ROLL.at, to: TODAY_ROLL.at + TODAY_ROLL.lasts },
    /** 領取鈕放大 */
    claimAt: cueAt.claim,
    endAt: Math.max(stillAt, cueAt.claim + CLAIM_CUE.lasts),
  }
}

/** 系統開了減少動態 */
export const isReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * 不用再提醒能領多少、按哪裡：金額直接到底，還沒放大的不放大，放大到一半的縮回來。
 * 用在載入接整頁進場卡，按下領取的那一刻（SceneEnterDemo）
 */
export const stopSceneCues = (phone: HTMLElement) => {
  phone
    .querySelectorAll(".scenePhone-strip")
    .forEach((strip) => strip.getAnimations().forEach((roll) => roll.cancel()))
  phone
    .querySelectorAll(".scenePhone-amount, .scenePhone-claimAllSlot")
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
}

type SceneStage = {
  /** 手機畫面 */
  phone: HTMLElement
  way: SceneWay
  /** 進度條補滿的那一刻（ms） */
  fullAt: number
  play: ScenePlay
}

/**
 * 進度條補滿之後的整段：拉成橫貫畫面的一條線、換成活動的邊框色 → 頁面從線上攤開 → 金額跑上去、第一屏的任務進度長出來 → 提醒能領多少、按哪裡。
 * 主視覺推近那一種，主視覺的圖從放大的樣子慢慢退回原本大小，比紙晚停。
 * 回傳載入畫面可以卸下的那一刻（ms）：紙全部停下來，金額也跑完
 */
export const buildSceneEnter = ({ phone, way, fullAt, play }: SceneStage) => {
  const find = (selector: string, root = phone) => [
    ...root.querySelectorAll<HTMLElement>(selector),
  ]
  const tracks = find(".loading-track")
  const { first } = findSceneBars(phone)
  const cueAt = getCueAt(way)

  /** 進度條拉成一條線的那段時間 */
  const stretching: KeyframeAnimationOptions = {
    duration: STRETCH.lasts,
    delay: fullAt + STRETCH.at,
    easing: STRETCH_EASE,
    fill: "both",
  }
  const wide = (phone.offsetWidth / tracks[0].offsetWidth) * 1.02
  const stillAt = playFold({
    phone,
    way,
    openAt: fullAt + FOLD_AT_MS,
    find,
    play,
  })
  play(
    tracks,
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
    delay: fullAt + STRETCH.at + STRETCH.lasts,
    fill: "both",
  })
  // 紙邊的那條線：攤到一半淡掉
  play(tracks, [{ opacity: 1 }, { opacity: 0 }], {
    duration: EDGE_OUT.lasts,
    delay: fullAt + FOLD_AT_MS + EDGE_OUT.later,
    fill: "both",
  })
  // 載入的兩行字收掉
  play(
    find(".loading-percent, .loading-text"),
    [{ opacity: 1 }, { opacity: 0 }],
    {
      duration: TEXT_OUT_MS,
      delay: fullAt + STRETCH.at,
      easing: "ease-out",
      fill: "both",
    },
  )
  play(find(".loading-mascot"), MASCOT_HOP, {
    duration: MASCOT_HOP_MS,
    delay: fullAt + STRETCH.at,
  })

  if (way === "hero")
    play(
      find(".scenePhone-bannerArt"),
      [{ transform: `scale(${HERO_ZOOM.from})` }, { transform: "none" }],
      {
        duration: HERO_ZOOM.lasts,
        delay: fullAt + FOLD_AT_MS,
        easing: HERO_ZOOM.ease,
        fill: "backwards",
      },
    )

  /** 金額從 0 跑到底，一次露一格；只有一格就不跑 */
  const roll = (selector: string, { at, lasts }: typeof AMOUNT_ROLL) => {
    const [strip] = find(`${selector} .scenePhone-strip`)
    const rows = strip.childElementCount
    if (way === "now" || rows < 2) return
    play(
      [strip],
      range(rows).map((row) => ({
        transform: `translateY(${(-100 * row) / rows}%)`,
        offset: row / (rows - 1),
        easing: "step-end",
      })),
      { duration: lasts, delay: fullAt + at, fill: "backwards" },
    )
  }
  roll(".scenePhone-amount", AMOUNT_ROLL)
  roll(".scenePhone-today", TODAY_ROLL)
  if (way !== "now") playFirstBars(map(first, "bar"), fullAt, play)
  // 能領多少先頂一下 → 換按鈕頂一下
  play(find(".scenePhone-amount"), AMOUNT_CUE.frames, {
    duration: AMOUNT_CUE.lasts,
    delay: fullAt + cueAt.amount,
  })
  play(find(".scenePhone-claimAllSlot"), CLAIM_CUE.frames, {
    duration: CLAIM_CUE.lasts,
    delay: fullAt + cueAt.claim,
  })

  if (way === "now") return stillAt
  // 整條數字卸下就跑不下去，要等它跑完
  return Math.max(stillAt, fullAt + TODAY_ROLL.at + TODAY_ROLL.lasts)
}

type SceneEnterOptions = {
  way: SceneWay
  /** 用幾倍速播，載入那段照常 */
  rate: number
  /** 載入畫面可以卸下了 */
  onDone: () => void
}

/**
 * 載入畫面接到整頁，回傳收掉這一次播放的函數。
 * 用在載入接整頁進場卡（SceneEnterDemo）
 *
 * 載入畫面擋住的地方點不到，露出來就點得到。
 * 補滿之後隨時捲得動，一捲動，剩下的加速播完。
 * 第一屏以下的任務進度，捲到看得見才長出來。
 * 減少動態：補滿後載入畫面直接淡掉，進度不長
 */
export const playSceneEnter = (
  phone: HTMLElement,
  { way, rate, onDone }: SceneEnterOptions,
): (() => void) => {
  const scroller = phone.querySelector(".scenePhone-scroller")
  if (!scroller) return () => {}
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
  const play: ScenePlay = (elements, frames, timing) =>
    elements.forEach((el) => start(el, frames, timing))
  /** 收掉手勢監聽用 */
  const gestures = new AbortController()
  /** 走到這一刻就收工，afterwards 是收工後接著做的事 */
  const finishAt = (at: number, afterwards?: () => void) => {
    start(phone, [], { duration: at }).onfinish = () => {
      gestures.abort()
      onDone()
      afterwards?.()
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
    play(
      [...phone.querySelectorAll<HTMLElement>(".loading-screen")],
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: REDUCED_FADE_MS, delay: FULL_AT_MS, fill: "both" },
    )
    finishAt(FULL_AT_MS + REDUCED_FADE_MS)
    return stop
  }

  const restBars = holdRestBars(scroller, findSceneBars(phone).rest)
  finishAt(
    buildSceneEnter({ phone, way, fullAt: FULL_AT_MS, play }),
    restBars.watch,
  )
  return () => {
    stop()
    restBars.stop()
  }
}
