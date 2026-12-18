import {
  buildBoxes,
  buildIntro,
  buildLights,
  buildSweep,
  buildTicker,
  syncMysteryBoxTicker,
  type MysteryBoxAnimationGroup,
  type MysteryBoxBuildContext,
  type MysteryBoxTickerItem,
} from "./animations"
import type { MysteryBoxConfig, MysteryBoxGroup } from "./types"

type MysteryBoxEngineOptions = {
  /** 一開始的參數 */
  config: MysteryBoxConfig
  /** 一開始四組循環各自開或關 */
  enabled: Record<MysteryBoxGroup, boolean>
  /** 要不要播進場 */
  withIntro: boolean
  /** 一開始是否在播 */
  playing: boolean
  /** 畫面時刻變了（播放中每一幀、拖動、重播）→ 回報目前毫秒數 */
  onTime: (ms: number) => void
}

/** 四組循環動效 */
const LOOP_GROUPS: MysteryBoxGroup[] = ["lights", "ticker", "boxes", "sweep"]

/** 只播一次且已經播完的動畫，再叫它播放會從頭重來 */
const isOver = (animation: Animation) => {
  const endTime = animation.effect?.getComputedTiming().endTime
  return Number(animation.currentTime) >= Number(endTime)
}

/** 等場景裡的圖片與字體就緒：按鈕寬度跟字體有關，要等字體到了才量得準 */
export const waitForMysteryBoxAssets = (stage: HTMLElement) =>
  Promise.all([
    document.fonts.ready,
    ...Array.from(stage.querySelectorAll("img"), (img) =>
      img.decode().catch(() => undefined),
    ),
  ])

/**
 * 播放控制：建立場景的所有動畫，並讓它們共用同一個時刻。
 *
 * 主時鐘：
 * 一個不畫任何東西的動畫，所有動畫的進度都以它為準。
 * 新建立的動畫會對齊到它目前的時刻、速度與暫停狀態。
 *
 * 拖動時間軸：
 * 把每個動畫的播放進度設成同一個毫秒數，畫面就是那一刻的樣子。
 */
export const createMysteryBoxEngine = (
  stage: HTMLElement,
  options: MysteryBoxEngineOptions,
) => {
  /** 各組動畫，暫停、重播、開關都靠它 */
  const registry: Record<MysteryBoxAnimationGroup, Set<Animation>> = {
    lights: new Set(),
    ticker: new Set(),
    boxes: new Set(),
    sweep: new Set(),
    intro: new Set(),
  }
  const { withIntro, onTime } = options
  let { config, enabled, playing } = options
  let rate = 1
  let clock: Animation | null = null
  let tickerItems: MysteryBoxTickerItem[] = []
  let frameId = 0

  const now = () => Number(clock?.currentTime) || 0

  const everyAnimation = () => [
    ...(clock ? [clock] : []),
    ...Object.values(registry).flatMap((set) => [...set]),
  ]

  /** 換播報文案 → 回報時刻 */
  const paint = () => {
    syncMysteryBoxTicker(tickerItems, config, now())
    onTime(now())
  }

  /** 播放中每一幀：回報時刻給時間軸，並看播報要不要換文案 */
  const tick = () => {
    if (!playing) return
    paint()
    frameId = requestAnimationFrame(tick)
  }

  const track: MysteryBoxBuildContext["track"] = (group, animation) => {
    registry[group].add(animation)
    animation.playbackRate = rate
    animation.currentTime = now()
    if (!playing) animation.pause()
  }

  const clearGroup = (group: MysteryBoxAnimationGroup) => {
    registry[group].forEach((animation) => animation.cancel())
    registry[group].clear()
  }

  const buildGroup = (group: MysteryBoxAnimationGroup) => {
    const context = { stage, config, withIntro, track }
    if (group === "lights") buildLights(context)
    if (group === "ticker") tickerItems = buildTicker(context)
    if (group === "boxes") buildBoxes(context)
    if (group === "sweep") buildSweep(context)
    if (group === "intro") buildIntro(context)
  }

  /** 重建進場：同一個元素上後建立的動畫優先，進場要蓋在循環上面，所以每次都排最後 */
  const rebuildIntro = () => {
    clearGroup("intro")
    if (withIntro) buildGroup("intro")
  }

  /** 播放或暫停 */
  const setPlaying = (next: boolean) => {
    playing = next
    cancelAnimationFrame(frameId)
    everyAnimation().forEach((animation) => {
      if (!playing) return animation.pause()
      if (!isOver(animation)) animation.play()
    })
    if (playing) frameId = requestAnimationFrame(tick)
  }

  /** 全部從頭再來，播放狀態不變 */
  const restartAll = () => {
    LOOP_GROUPS.forEach(clearGroup)
    clock?.cancel()
    clock = new Animation(new KeyframeEffect(null, null, { duration: 1e9 }))
    clock.playbackRate = rate
    clock.play()
    if (!playing) clock.pause()
    LOOP_GROUPS.forEach((group) => enabled[group] && buildGroup(group))
    rebuildIntro()
    paint()
  }

  return {
    setPlaying,
    restartAll,

    /** 換參數，下次重建動畫時生效 */
    setConfig: (next: MysteryBoxConfig) => {
      config = next
    },

    /** 換四組循環的開關，下次重建動畫時生效 */
    setEnabled: (next: Record<MysteryBoxGroup, boolean>) => {
      enabled = next
    },

    /** 只重建某一組循環，其他組照常播 */
    restartGroup: (group: MysteryBoxGroup) => {
      clearGroup(group)
      if (enabled[group]) buildGroup(group)
      rebuildIntro()
      paint()
    },

    /** 從頭播放 */
    replay: () => {
      playing = true
      restartAll()
      setPlaying(true)
    },

    /** 把所有動畫擺到第 ms 毫秒的樣子 */
    seek: (ms: number) => {
      everyAnimation().forEach((animation) => {
        animation.currentTime = ms
        if (!playing) animation.pause()
      })
      paint()
    },

    /** 換播放倍率 */
    setRate: (next: number) => {
      rate = next
      everyAnimation().forEach((animation) => {
        animation.playbackRate = rate
      })
    },

    /** 取消所有動畫，離開頁面時用 */
    destroy: () => {
      cancelAnimationFrame(frameId)
      everyAnimation().forEach((animation) => animation.cancel())
    },
  }
}

export type MysteryBoxEngine = ReturnType<typeof createMysteryBoxEngine>
