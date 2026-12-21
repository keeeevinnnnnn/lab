import { PREVIEW_INTRO_GROUP } from "./constants"
import type { PreviewBuild, PreviewFrameSync } from "./types"

type PreviewEngineOptions<Config> = {
  /** 一開始的參數 */
  config: Config
  /** 一開始各組循環開或關 */
  enabled: Record<string, boolean>
  /** 要不要播進場 */
  withIntro: boolean
  /** 一開始是否在播 */
  playing: boolean
  /** 循環動效有哪幾組，照這個順序建立 */
  loopGroups: string[]
  /** 建立某一組動效的所有動畫 */
  build: PreviewBuild<Config>
  /** 畫面時刻變了（播放中每一幀、拖動、重播）→ 回報目前毫秒數 */
  onTime: (ms: number) => void
}

/** 只播一次且已經播完的動畫，再叫它播放會從頭重來 */
const isOver = (animation: Animation) => {
  const endTime = animation.effect?.getComputedTiming().endTime
  return Number(animation.currentTime) >= Number(endTime)
}

/** 等場景裡的圖片與字體就緒：有些尺寸跟字體有關，要等字體到了才量得準 */
export const waitForPreviewAssets = (stage: HTMLElement) =>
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
export const createPreviewEngine = <Config>(
  stage: HTMLElement,
  options: PreviewEngineOptions<Config>,
) => {
  /** 各組動畫，暫停、重播、開關都靠它 */
  const registry = new Map<string, Set<Animation>>()
  /** 各組跟著時刻更新的動作 */
  const syncs = new Map<string, PreviewFrameSync<Config>>()
  const { withIntro, loopGroups, build, onTime } = options
  let { config, enabled, playing } = options
  let rate = 1
  let clock: Animation | null = null
  let frameId = 0

  const now = () => Number(clock?.currentTime) || 0

  const everyAnimation = () => [
    ...(clock ? [clock] : []),
    ...[...registry.values()].flatMap((set) => [...set]),
  ]

  /** 跑各組跟著時刻更新的動作 → 回報時刻 */
  const paint = () => {
    syncs.forEach((sync) => sync(now(), config))
    onTime(now())
  }

  /** 播放中每一幀：回報時刻給時間軸 */
  const tick = () => {
    if (!playing) return
    paint()
    frameId = requestAnimationFrame(tick)
  }

  const track = (group: string, animation: Animation) => {
    const set = registry.get(group) ?? new Set<Animation>()
    registry.set(group, set.add(animation))
    animation.playbackRate = rate
    animation.currentTime = now()
    if (!playing) animation.pause()
  }

  const clearGroup = (group: string) => {
    registry.get(group)?.forEach((animation) => animation.cancel())
    registry.delete(group)
    syncs.delete(group)
  }

  const buildGroup = (group: string) => {
    const sync = build(group, { stage, config, withIntro, track })
    if (sync) syncs.set(group, sync)
  }

  /** 重建進場：同一個元素上後建立的動畫優先，進場要蓋在循環上面，所以每次都排最後 */
  const rebuildIntro = () => {
    clearGroup(PREVIEW_INTRO_GROUP)
    if (withIntro) buildGroup(PREVIEW_INTRO_GROUP)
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
    loopGroups.forEach(clearGroup)
    clock?.cancel()
    clock = new Animation(new KeyframeEffect(null, null, { duration: 1e9 }))
    clock.playbackRate = rate
    clock.play()
    if (!playing) clock.pause()
    loopGroups.forEach((group) => enabled[group] && buildGroup(group))
    rebuildIntro()
    paint()
  }

  return {
    setPlaying,
    restartAll,

    /** 換參數，下次重建動畫時生效 */
    setConfig: (next: Config) => {
      config = next
    },

    /** 換各組循環的開關，下次重建動畫時生效 */
    setEnabled: (next: Record<string, boolean>) => {
      enabled = next
    },

    /** 只重建某一組循環，其他組照常播 */
    restartGroup: (group: string) => {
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

export type PreviewEngine<Config> = ReturnType<
  typeof createPreviewEngine<Config>
>
