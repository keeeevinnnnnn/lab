import { MYSTERY_BOX_STAGE_WIDTH } from "./constants"
import type { MysteryBoxConfig } from "./types"
import {
  type PreviewBuild,
  type PreviewBuildContext,
  PREVIEW_INTRO_GROUP,
} from "@/components/MotionPreview"
import { EASE } from "@/constant/ease"

/**
 * 場景裡所有動效的關鍵影格。
 * 只動 transform 與 opacity，一律用 element.animate() 交給瀏覽器播；
 * 這樣時間軸才能靠設定每個動畫的播放進度來拖動。
 */

/** 一條播報膠囊的起跑延遲與一趟時長，換文案時用 */
export type MysteryBoxTickerItem = {
  item: HTMLElement
  delay: number
  duration: number
  base: number
}

/** 建立動畫時需要的東西 */
type MysteryBoxBuildContext = PreviewBuildContext<MysteryBoxConfig>

/** 進場位移曲線 */
const INTRO_EASE = `cubic-bezier(${EASE.power3Out.join(", ")})`
/** 盲盒落入曲線，略衝過頭再回來 */
const BOX_DROP_EASE = `cubic-bezier(${EASE.backOut.join(", ")})`

const queryAll = (root: HTMLElement, selector: string) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector))
const pick = (list: number[], index: number) => list[index % list.length]

/** 進場播完的時刻：最後一台設備的盲盒落定後再等 0.2 秒，循環抖動才起跑 */
export const getMysteryBoxIntroEnd = (config: MysteryBoxConfig) => {
  const cfg = config.intro
  return (
    cfg.deviceAt +
    (cfg.deviceOrder.length - 1) * cfg.deviceStagger +
    cfg.boxAfter +
    cfg.boxDuration +
    200
  )
}

/** 盲盒抖動的一整輪：至少要裝得下四次抖動 */
export const getMysteryBoxShakeCycle = (config: MysteryBoxConfig) =>
  Math.max(
    config.rhythm.boxCycle,
    config.rhythm.boxStep * (config.rhythm.boxOrder.length - 1) +
      config.shake.duration,
  )

/** 燈光氛圍：每盞燈只動自己的 opacity，週期與起點各不相同 */
export const buildLights = ({
  stage,
  config,
  track,
}: MysteryBoxBuildContext) => {
  const cfg = config.lights
  const loop: KeyframeAnimationOptions = {
    iterations: Infinity,
    easing: "ease-in-out",
    direction: "alternate",
  }

  // 呼吸：負 delay 讓各盞燈從週期中間起跑，彼此錯開
  for (const kind of ["beam", "cyan", "halo", "glow", "boxGlow"] as const) {
    queryAll(stage, `[data-light="${kind}"]`).forEach((el, i) => {
      const duration = pick(cfg[kind].period, i) / cfg.tempo
      track(
        "lights",
        el.animate([{ opacity: cfg[kind].hi }, { opacity: cfg[kind].lo }], {
          ...loop,
          duration,
          delay: -duration * ((i * 0.37 + 0.2) % 1),
        }),
      )
    })
  }

  // 光束左右搖擺：只轉動，跟上面的明暗呼吸是兩條獨立的軌
  queryAll(stage, '[data-light="beam"]').forEach((el, i) => {
    const duration = (cfg.beamSway.period * (i ? 1.39 : 1)) / cfg.tempo
    track(
      "lights",
      el.animate(
        [
          { transform: `rotate(${-cfg.beamSway.sway}deg)` },
          { transform: `rotate(${cfg.beamSway.sway}deg)` },
        ],
        { ...loop, duration, delay: -duration * (i ? 0.85 : 0.3) },
      ),
    )
  })

  // 星光：變暗的同時略微縮小
  queryAll(stage, '[data-light="spark"]').forEach((el, i) => {
    const duration = pick(cfg.spark.period, i) / cfg.tempo
    track(
      "lights",
      el.animate(
        [
          { opacity: cfg.spark.hi, transform: "scale(1)" },
          { opacity: cfg.spark.lo, transform: `scale(${cfg.spark.scale})` },
        ],
        { ...loop, duration, delay: -duration * ((i * 0.43) % 1) },
      ),
    )
  })

  // 標題閃電：常亮，每個週期快速暗兩下
  queryAll(stage, '[data-light="bolt"]').forEach((el, i) => {
    const duration = pick(cfg.bolt.period, i) / cfg.tempo
    track(
      "lights",
      el.animate(
        [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: 0.6 },
          { opacity: cfg.bolt.dip, offset: 0.63 },
          { opacity: 0.95, offset: 0.66 },
          { opacity: cfg.bolt.dip + 0.2, offset: 0.69 },
          { opacity: 1, offset: 0.74 },
          { opacity: 1, offset: 1 },
        ],
        {
          iterations: Infinity,
          duration,
          delay: -duration * ((i * 0.31) % 1),
        },
      ),
    )
  })
}

/**
 * 中獎播報：膠囊從右側進入 → 等速向左 → 到左側淡出。
 * 回傳每條膠囊的節拍，換文案時用（syncMysteryBoxTicker）
 */
export const buildTicker = ({
  stage,
  config,
  withIntro,
  track,
}: MysteryBoxBuildContext): MysteryBoxTickerItem[] => {
  const cfg = config.ticker
  // 一趟走的總距離 = 相鄰膠囊左緣的距離 × 每行條數，首尾相接時間距才不變
  const travel = (cfg.width + cfg.gap) * cfg.perRow
  // 從畫面右緣外出發
  const startX = MYSTERY_BOX_STAGE_WIDTH
  const endX = startX - travel
  /** 走到某個 x 時是這一趟的幾成 */
  const at = (x: number) => (startX - x) / travel
  const keyframes: Keyframe[] = [
    { transform: `translateX(${startX}px)`, opacity: 1, offset: 0 },
    { opacity: 1, offset: at(cfg.fadeFrom) },
    { opacity: 0, offset: at(cfg.fadeFrom - cfg.fadeLength) },
    { transform: `translateX(${endX}px)`, opacity: 0, offset: 1 },
  ]
  const duration = (travel / cfg.speed) * 1000

  const items: MysteryBoxTickerItem[] = []
  queryAll(stage, ".tk-row").forEach((row, rowIndex) => {
    row.style.top = `${cfg.rows[rowIndex].top}px`
    queryAll(row, ".tk-item").forEach((item, i) => {
      // 播進場：畫面先空著，到播報那一拍才陸續從右側進入，第二行晚半個間隔
      // 不播進場：負 delay 讓畫面一開始就有膠囊在路上
      const delay = withIntro
        ? config.intro.tickerAt + (duration * (i + rowIndex * 0.5)) / cfg.perRow
        : -duration * ((i / cfg.perRow + cfg.rows[rowIndex].phase) % 1)
      items.push({ item, delay, duration, base: rowIndex * cfg.perRow + i })
      track(
        "ticker",
        item.animate(keyframes, {
          duration,
          delay,
          easing: "linear",
          fill: "backwards",
          iterations: Infinity,
        }),
      )
    })
  })
  return items
}

/** 每條膠囊走到第幾趟就顯示第幾組文案 */
export const syncMysteryBoxTicker = (
  items: MysteryBoxTickerItem[],
  config: MysteryBoxConfig,
  now: number,
) => {
  const { messages } = config.ticker
  for (const { item, delay, duration, base } of items) {
    const lap = Math.max(0, Math.floor((now - delay) / duration))
    const index = (base + lap * items.length) % messages.length
    if (item.dataset.message === String(index)) continue
    item.dataset.message = String(index)
    const [prize, name] = messages[index]
    const prizeEl = item.querySelector(".tk-prize")
    const nameEl = item.querySelector(".tk-name")
    if (prizeEl) prizeEl.textContent = prize
    if (nameEl) nameEl.textContent = name
  }
}

/** 盲盒抖動：四個盒子共用一個週期，依次各抖一下，其餘時間靜止 */
export const buildBoxes = ({
  stage,
  config,
  withIntro,
  track,
}: MysteryBoxBuildContext) => {
  const { rhythm, shake } = config
  const cycle = getMysteryBoxShakeCycle(config)
  const last = shake.rotate.length - 1
  /** 一次抖動的第 i 個姿勢 */
  const pose = (i: number) =>
    `translateY(${shake.lift[i] * shake.rise}px) rotate(${shake.rotate[i] * shake.angle}deg)`

  rhythm.boxOrder.forEach((boxId, turn) => {
    const box = stage.querySelector(`[data-box="${boxId}"]`)
    if (!box) return
    // 這個盒子的抖動排在週期的 [begin, begin + span] 這一段
    const begin = (turn * rhythm.boxStep) / cycle
    const span = shake.duration / cycle
    const keyframes: Keyframe[] = [
      ...(begin > 0 ? [{ transform: pose(0), offset: 0 }] : []),
      ...shake.rotate.map((_, i) => ({
        transform: pose(i),
        offset: begin + (span * i) / last,
        easing: "ease-in-out",
      })),
      { transform: pose(last), offset: 1 },
    ]
    track(
      "boxes",
      box.animate(keyframes, {
        duration: cycle,
        iterations: Infinity,
        delay: withIntro ? getMysteryBoxIntroEnd(config) : rhythm.boxFirstDelay,
      }),
    )
  })
}

/** 膠囊形（寬 w 高 h）上，從頂邊中點順時針走到周長的 t 成時，相對中心的角度（0 到 360，12 點方向為 0） */
const angleOnPill = (w: number, h: number, t: number) => {
  const r = h / 2
  // 直線段的一半
  const a = (w - h) / 2
  const arc = Math.PI * r
  let d = t * (4 * a + 2 * arc)
  let x: number
  let y: number
  if (d < a) {
    x = d
    y = -r
  } else if ((d -= a) < arc) {
    x = a + r * Math.sin(d / r)
    y = -r * Math.cos(d / r)
  } else if ((d -= arc) < 2 * a) {
    x = a - d
    y = r
  } else if ((d -= 2 * a) < arc) {
    x = -a - r * Math.sin(d / r)
    y = r * Math.cos(d / r)
  } else {
    x = -a + (d - arc)
    y = -r
  }
  const deg = (Math.atan2(x, -y) * 180) / Math.PI
  return deg < 0 ? deg + 360 : deg
}

/**
 * 按鈕描邊掃光：高光沿膠囊形描邊走一圈，四個按鈕各自循環、錯開啟動。
 * 高光是一塊錐形漸層，只做旋轉；
 * 先算出走到周長幾成時該轉到幾度，寫成關鍵影格，高光在直線段與圓角才會等速
 */
export const buildSweep = ({
  stage,
  config,
  track,
}: MysteryBoxBuildContext) => {
  const { rhythm, sweepSteps } = config
  const cycle = rhythm.sweepLap + rhythm.sweepRest
  // 週期裡用來走一圈的那一段
  const lap = rhythm.sweepLap / cycle
  const spin = (deg: number) => `translate(-50%, -50%) rotate(${deg}deg)`

  queryAll(stage, ".pill").forEach((pill, i) => {
    const ring = pill.querySelector(".pill-ring")
    const light = ring?.firstElementChild
    if (!ring || !light) return

    const turn: Keyframe[] = Array.from({ length: sweepSteps + 1 }, (_, s) => ({
      transform: spin(
        s === sweepSteps
          ? 360
          : angleOnPill(pill.offsetWidth, pill.offsetHeight, s / sweepSteps),
      ),
      offset: (s / sweepSteps) * lap,
    }))
    if (lap < 1) turn.push({ transform: spin(360), offset: 1 })

    // 有休息：每圈淡入 → 保持 → 快結束時淡出；不休息：高光一直亮著
    const fade: Keyframe[] =
      rhythm.sweepRest > 0
        ? [
            { opacity: 0, offset: 0 },
            { opacity: 1, offset: lap * 0.1 },
            { opacity: 1, offset: lap * 0.8 },
            { opacity: 0, offset: lap },
            { opacity: 0, offset: 1 },
          ]
        : [{ opacity: 1 }, { opacity: 1 }]

    const timing: KeyframeAnimationOptions = {
      duration: cycle,
      iterations: Infinity,
      delay: -cycle * ((i * rhythm.sweepStagger) % 1),
    }
    track("sweep", light.animate(turn, timing))
    track("sweep", ring.animate(fade, timing))
  })
}

/**
 * 進場：標題落下 → 閃電通電 → 四台設備依次浮起 → 盲盒落入 → 按鈕長出。
 * 每一段只動一個東西的一個動作；位移走長曲線，淡入另走一條 0.3 秒線性的軌
 */
export const buildIntro = ({
  stage,
  config,
  track,
}: MysteryBoxBuildContext) => {
  const cfg = config.intro
  /** 只播一次，起跑前先停在第一格 */
  const once = (
    el: Element | null,
    keyframes: Keyframe[],
    timing: KeyframeAnimationOptions,
  ) => {
    if (!el) return
    track("intro", el.animate(keyframes, { fill: "backwards", ...timing }))
  }
  /** 位移或縮放一條軌，淡入另一條軌 */
  const enter = (
    el: Element | null,
    from: string,
    to: string,
    timing: { delay: number; duration: number; easing?: string; fade?: number },
  ) => {
    const { delay, duration, easing = INTRO_EASE, fade = 300 } = timing
    once(el, [{ transform: from }, { transform: to }], {
      delay,
      duration,
      easing,
    })
    once(el, [{ opacity: 0 }, { opacity: 1 }], {
      delay,
      duration: fade,
      easing: "linear",
    })
  }

  // 標題從上方落定
  enter(
    stage.querySelector(".title-wrap"),
    `translateY(${-cfg.titleDrop}px)`,
    "translateY(0)",
    { delay: cfg.titleAt, duration: 800 },
  )

  // 閃電通電：閃兩下才穩定亮起
  queryAll(stage, '[data-light="bolt"]').forEach((el, i) => {
    once(
      el,
      [
        { opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.2 },
        { opacity: 0.15, offset: 0.4 },
        { opacity: 1, offset: 0.6 },
        { opacity: 0.5, offset: 0.8 },
        { opacity: 1, offset: 1 },
      ],
      { delay: cfg.boltAt + i * 90, duration: 480 },
    )
  })

  cfg.deviceOrder.forEach((devId, turn) => {
    const deviceAt = cfg.deviceAt + turn * cfg.deviceStagger
    const boxAt = deviceAt + cfg.boxAfter
    const pillAt = boxAt + cfg.pillAfter
    const drop = devId === 3 ? cfg.boxDrop / 2 : cfg.boxDrop

    // 設備從下方浮起
    enter(
      stage.querySelector(`.dev-body[data-dev="${devId}"]`),
      `translateY(${cfg.deviceRise}px)`,
      "translateY(0)",
      { delay: deviceAt, duration: 800 },
    )
    // 盲盒從上方落入
    enter(
      stage.querySelector(`[data-box="${devId}"]`),
      `translateY(${-drop}px)`,
      "translateY(0)",
      {
        delay: boxAt,
        duration: cfg.boxDuration,
        easing: BOX_DROP_EASE,
        fade: 180,
      },
    )
    // 盲盒落到位的那一刻，盒底的光放大一下
    once(
      stage.querySelector(`[data-flare="${devId}"]`),
      [
        { transform: "scale(1)" },
        { transform: `scale(${cfg.flareScale})`, offset: 0.35 },
        { transform: "scale(1)" },
      ],
      {
        delay: boxAt + cfg.boxDuration * 0.7,
        duration: 450,
        easing: "ease-out",
      },
    )
    // 按鈕從 0.9 長到 1
    enter(
      stage.querySelector(`.pill[data-dev="${devId}"]`),
      "scale(0.9)",
      "scale(1)",
      { delay: pillAt, duration: 300 },
    )
  })

  // 主盲盒旁的兩顆星光等盲盒落定才出現
  queryAll(stage, ".box-spark").forEach((el) => {
    once(el, [{ opacity: 0 }, { opacity: 1 }], {
      delay: cfg.deviceAt + cfg.boxAfter + cfg.boxDuration,
      duration: 300,
      easing: "linear",
    })
  })
}

/**
 * 建立某一組動效的所有動畫，給預覽頁的播放控制呼叫。
 * 中獎播報另外回傳「跟著時刻換文案」的動作
 */
export const buildMysteryBoxGroup: PreviewBuild<MysteryBoxConfig> = (
  group,
  context,
) => {
  if (group === "lights") return buildLights(context)
  if (group === "boxes") return buildBoxes(context)
  if (group === "sweep") return buildSweep(context)
  if (group === PREVIEW_INTRO_GROUP) return buildIntro(context)
  if (group !== "ticker") return
  const items = buildTicker(context)
  return (ms, config) => syncMysteryBoxTicker(items, config, ms)
}
