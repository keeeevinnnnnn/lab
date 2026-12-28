import { EASE } from "@/constant/ease"
import { cubicBezier, interpolate } from "framer-motion"
import { mapValues, range } from "lodash"

/** 走到某個點的曲線：進度 0 到 1 → 走了多少，text 是給開發看的寫法 */
export type TrackEase = ((progress: number) => number) & { text: string }

/** 軌道上的一個點：時刻（ms）、值、走到這個點的曲線，不給就是等速 */
export type TrackKey = [ms: number, value: number, ease?: TrackEase]

/** 有曲線的段落每隔幾毫秒取一格 */
const SAMPLE_MS = 8
/** 瞬間切換的前一格離切換那一刻多近（ms） */
const STEP_MS = 0.01

/** 用四個控制點定一條曲線 */
export const defineTrackEase = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): TrackEase =>
  Object.assign(cubicBezier(x1, y1, x2, y2), {
    text: `cubic-bezier(${[x1, y1, x2, y2].join(", ")})`,
  })

/** 用公式定一條曲線，text 是給開發看的說法 */
const defineTrackFormula = (
  run: (progress: number) => number,
  text: string,
): TrackEase => Object.assign(run, { text })

/** 用彈簧定一條曲線：勁度、阻尼、多久算停下來（ms），重量固定 1；阻尼要小到會來回晃才能用 */
export const defineTrackSpring = (
  stiffness: number,
  damping: number,
  ms: number,
): TrackEase => {
  const decay = damping / 2
  const speed = Math.sqrt(stiffness - decay ** 2)
  return defineTrackFormula((p) => {
    if (p >= 1) return 1
    const seconds = (p * ms) / 1000
    const swing =
      Math.cos(speed * seconds) + (decay / speed) * Math.sin(speed * seconds)
    return 1 - Math.exp(-decay * seconds) * swing
  }, `彈簧 stiffness ${stiffness}、damping ${damping}`)
}

/** 曲線 */
export const TRACK_EASE = {
  /** 到了那一刻才瞬間換成新的值 */
  step: defineTrackFormula((p) => (p < 1 ? 0 : 1), "到這一刻瞬間換"),
  /** 先快後慢，最平的一條 */
  out: defineTrackEase(0, 0, 0.58, 1),
  /** 兩頭慢中間快 */
  inOut: defineTrackEase(0.42, 0, 0.58, 1),
  /** 先快後慢，尾段很長 */
  power3Out: defineTrackEase(...EASE.power3Out),
  /** 衝過頭一點再回來 */
  backOut: defineTrackEase(0.33, 1.53, 0.69, 0.99),
  /** 往上拋，越來越慢 */
  quadOut: defineTrackFormula(
    (p) => 1 - (1 - p) ** 2,
    "cubic-bezier(0.333, 0.667, 0.667, 1)",
  ),
  /** 往下掉，越來越快 */
  quadIn: defineTrackFormula(
    (p) => p * p,
    "cubic-bezier(0.333, 0, 0.667, 0.333)",
  ),
  /** 上下來回 */
  sine: defineTrackFormula(
    (p) => 0.5 - 0.5 * Math.cos(Math.PI * p),
    "cubic-bezier(0.37, 0, 0.63, 1)",
  ),
} satisfies Record<string, TrackEase>

/** 軌道 → 給時刻就回傳那一刻的值 */
export const readTrack = (keys: TrackKey[]) =>
  interpolate(
    keys.map(([ms]) => ms),
    keys.map(([, value]) => value),
    { ease: keys.slice(1).map(([, , ease]) => ease ?? ((p: number) => p)) },
  )

/** 軌道停在某一刻：後面的點拿掉，走到一半的那一段只留走過的部分 */
export const cutTrack = (keys: TrackKey[], ms: number): TrackKey[] => {
  const index = keys.findIndex(([at]) => at >= ms)
  if (index < 0) return [...keys, [ms, keys[keys.length - 1][1]]]
  if (index === 0) return [[ms, keys[0][1]]]
  const [from] = keys[index - 1]
  const [to, , ease] = keys[index]
  const done = (ms - from) / (to - from)
  const value = readTrack(keys)(ms)
  const reached = ease?.(done) ?? 0
  // 等速、剛好停在點上、或才剛起步：不用切曲線
  if (!ease || done === 1 || Math.abs(reached) < 0.001)
    return [...keys.slice(0, index), [ms, value, ease]]
  const cut = defineTrackFormula(
    (p) => ease(p * done) / reached,
    `${ease.text} 只走前 ${Math.round(done * 100)}%`,
  )
  return [...keys.slice(0, index), [ms, value, cut]]
}

/** 到了某一刻不再照原本的走，改成用一段時間走到新的值 */
export const moveTrack = (
  keys: TrackKey[],
  at: number,
  ms: number,
  value: number,
  ease = TRACK_EASE.out,
): TrackKey[] => [...cutTrack(keys, at), [at + ms, value, ease]]

type SwayOptions = {
  /** 以哪個值為中心 */
  middle: number
  /** 往兩邊各走多少，負的就是先往小的那一邊 */
  reach: number
  /** 從一邊走到另一邊要多久（ms） */
  halfMs: number
  /** 晃到哪一刻為止（ms） */
  until: number
}

/** 接在軌道後面來回晃，晃到 until 那一刻；軌道本身還沒走完就到了，就停在半路 */
export const swayTrack = (
  keys: TrackKey[],
  { middle, reach, halfMs, until }: SwayOptions,
): TrackKey[] => {
  const [from] = keys[keys.length - 1]
  if (until <= from) return cutTrack(keys, until)
  const count = Math.ceil((until - from) / halfMs)
  const sways = range(count).map((index): TrackKey => [
    from + halfMs * (index + 1),
    middle + reach * (index % 2 ? -1 : 1),
    TRACK_EASE.sine,
  ])
  return cutTrack([...keys, ...sways], until)
}

/** 一輪裡的一步：花多久（ms）、走到多少、走過去的曲線，不給就是等速 */
export type TrackStep = [ms: number, value: number, ease?: TrackEase]

/** 接在軌道後面一直重複同一輪，到 until 那一刻為止；軌道本身還沒走完就到了，就停在半路 */
export const loopTrack = (
  keys: TrackKey[],
  round: TrackStep[],
  until: number,
): TrackKey[] => {
  const looped = [...keys]
  let [at] = keys[keys.length - 1]
  while (at < until) {
    const [ms, value, ease] =
      round[(looped.length - keys.length) % round.length]
    at += ms
    looped.push([at, value, ease])
  }
  return cutTrack(looped, until)
}

/** 一條軌道寫成給開發看的文字：名稱 → 一行一段「起～訖：從多少到多少（曲線）」；整條沒在動就不寫 */
export const formatTrack = (label: string, keys: TrackKey[]) => {
  const lines = keys.flatMap(([to, value, ease], index) => {
    if (!index) return []
    const [from, last] = keys[index - 1]
    const [before, after] = [+last.toFixed(2), +value.toFixed(2)]
    if (before === after) return []
    const change = `${before} → ${after}`
    if (ease === TRACK_EASE.step)
      return [`- ${Math.round(to)}：${change}（${ease.text}）`]
    if (to <= from) return []
    const times = `${Math.round(from)}～${Math.round(to)}`
    return [`- ${times}：${change}（${ease?.text ?? "等速"}）`]
  })
  return lines.length ? [[label, ...lines].join("\n")] : []
}

/** 一條軌道要取哪些時刻：有曲線的段落照同一組格線密集取，瞬間切換的前後各取一次，其餘只取頭尾 */
const getSampleTimes = (keys: TrackKey[]) =>
  keys.flatMap(([to, , ease], index) => {
    if (!ease || !index) return [to]
    if (ease === TRACK_EASE.step) return [to - STEP_MS, to]
    const from = keys[index - 1][0]
    const steps = range(Math.ceil(from / SAMPLE_MS), to / SAMPLE_MS)
    return [...steps.map((step) => step * SAMPLE_MS), to]
  })

/** 一條軌道每一次瞬間切換的前一格：值要停住，不能滑到下一格 */
const getHoldTimes = (keys: TrackKey[]) =>
  keys.flatMap(([to, , ease], index) =>
    index && ease === TRACK_EASE.step ? [to - STEP_MS] : [],
  )

type TrackPlayerOptions = {
  /** 畫面的根元素 */
  stage: HTMLElement
  /** 全部播完（ms） */
  endAt: number
  /** 登記動畫 */
  track: (animation: Animation) => void
}

/** 讓畫面裡的元素照軌道動：每一個動畫都從第 0 毫秒播到全部播完，拖到哪一刻都對得上 */
export const createTrackPlayer =
  ({ stage, endAt, track }: TrackPlayerOptions) =>
  <Tracks extends Record<string, TrackKey[]>>(
    selector: string,
    tracks: Tracks,
    draw: (value: { [Name in keyof Tracks]: number }) => Keyframe,
  ) => {
    const elements = stage.querySelectorAll(selector)
    if (!elements.length) return
    const readers = mapValues(tracks, (keys: TrackKey[]) => readTrack(keys))
    const times = [0, ...Object.values(tracks).flatMap(getSampleTimes), endAt]
    const holds = new Set(Object.values(tracks).flatMap(getHoldTimes))
    const frames = [...new Set(times)]
      .filter((ms) => ms >= 0 && ms <= endAt)
      .sort((a, b) => a - b)
      .map((ms) => ({
        ...draw(mapValues(readers, (read) => read(ms))),
        offset: ms / endAt,
        easing: holds.has(ms) ? "step-end" : "linear",
      }))
    elements.forEach((element) =>
      track(element.animate(frames, { duration: endAt, fill: "both" })),
    )
  }

/** 讓元素照軌道動的函數，建立畫面時用 */
export type TrackPlayer = ReturnType<typeof createTrackPlayer>

type PlayTracksOptions = {
  /** 全部播完（ms） */
  endAt: number
  /** 播放速度 */
  rate: number
  /** 建立所有動畫，每一個都用 track 登記 */
  build: (track: (animation: Animation) => void) => void
  /** 播到哪一刻先停住（ms），等 resume 才接著播；不給就一路播完 */
  holdAt?: number
  /** resume 從哪一刻接著播（ms），不給就從停住的那一刻 */
  resumeAt?: number
}

/** 只用來計時的動畫，不畫任何東西 */
const createClock = (duration: number) =>
  new Animation(new KeyframeEffect(null, null, { duration }))

/**
 * 直接播一次：
 * held → 播到 holdAt 停住了回 true，中途停掉或提早接著播回 false
 * finished → 播完回 true，中途停掉回 false
 * now → 播到第幾毫秒
 * hurry → holdAt 之前剩下的用幾倍速走完
 * resume → 從 resumeAt 接著播，還沒到也直接跳過去
 * stop → 停掉，回到沒播過的樣子
 */
export const playTracks = ({
  endAt,
  rate,
  build,
  holdAt = endAt,
  resumeAt = holdAt,
}: PlayTracksOptions) => {
  /** 這一次播的所有動畫 */
  const running: Animation[] = []
  const track = (animation: Animation) => {
    animation.playbackRate = rate
    running.push(animation)
  }
  build(track)
  const clock = createClock(endAt)
  track(clock)
  clock.play()
  /** 數到停住的那一刻 */
  const timer = createClock(holdAt)
  timer.playbackRate = rate
  timer.play()
  /** 全部跳到某一刻：停住，或從那裡接著播 */
  const jump = (way: "pause" | "play", at: number) =>
    running.forEach((animation) => {
      animation.playbackRate = rate
      animation.currentTime = at
      animation[way]()
    })
  return {
    held: timer.finished.then(
      () => {
        if (holdAt < endAt) jump("pause", holdAt)
        return true
      },
      () => false,
    ),
    finished: clock.finished.then(
      () => true,
      () => false,
    ),
    now: () => Number(clock.currentTime),
    hurry: (times: number) => {
      if (timer.playState !== "running") return
      ;[...running, timer].forEach((animation) => {
        animation.playbackRate = rate * times
      })
    },
    resume: () => {
      timer.cancel()
      jump("play", resumeAt)
    },
    stop: () => {
      timer.cancel()
      running.forEach((animation) => animation.cancel())
    },
  }
}

/** 正在播的這一次 */
export type PlayingTracks = ReturnType<typeof playTracks>
