import {
  defineTrackEase,
  readTrack,
  TRACK_EASE,
  type TrackEase,
  type TrackKey,
} from "../../../../tracks"
import {
  type ClaimReward,
  getClaimAmountScale,
  getClaimAmountWidth,
  getClaimChars,
  getClaimCharXs,
} from "./constants"
import { clamp, mapValues, omit, range, sum, sumBy, uniq } from "lodash"

/** 一樣東西在某一刻的樣子，位移都是窗寬 356 時的 px */
type ClaimPose = {
  opacity: number
  /** 離原位多遠 */
  x: number
  y: number
  /** 大小 */
  scale: number
  /** 再乘上去的寬與高，壓扁拉長用 */
  scaleX: number
  scaleY: number
  /** 歪幾度，順時針是正的 */
  tilt: number
  /** 金額的一格停在哪個數字 */
  digit: number
}

/** 一樣東西怎麼動，沒寫到的就是不動 */
export type ClaimMotion = Partial<Record<keyof ClaimPose, TrackKey[]>>

/** 到某一刻要變成的樣子，走過去的曲線不給就是等速 */
export type ClaimFrame = [
  ms: number,
  pose: Partial<ClaimPose>,
  ease?: TrackEase,
]

/** 窗的完整時間表 */
export type ClaimWindowPlan = {
  /** 每一樣東西各自怎麼動，名字就是 class 的後半段 */
  motions: Record<string, ClaimMotion>
  /** 從等級牌掉下來的金幣 */
  drops: ClaimMotion[]
  /** 等級牌 */
  levels: ClaimMotion[]
  /** 金額的每一個字，由左到右 */
  chars: ClaimMotion[]
  /** 可以按 Confirm（ms） */
  readyAt: number
  /** 最後一關掉進小豬，金額換成總額（ms） */
  lastAt: number
  /** 全部播完（ms） */
  endAt: number
}

/** 停好、沒有在動的樣子 */
const REST: ClaimPose = {
  opacity: 1,
  x: 0,
  y: 0,
  scale: 1,
  scaleX: 1,
  scaleY: 1,
  tilt: 0,
  digit: 0,
}

/** 曲線 */
export const CLAIM_CURVE = {
  /** 一動就快，慢慢停 */
  settle: defineTrackEase(0.2, 0.8, 0.2, 1),
  /** 衝過頭一點點再回來 */
  back: defineTrackEase(0.25, 1.35, 0.45, 1),
  /** 往上跳，越來越慢 */
  rise: defineTrackEase(0.15, 0.7, 0.4, 1),
  /** 往下掉，越來越快 */
  fall: defineTrackEase(0.55, 0, 0.9, 0.45),
  /** 來回 */
  sway: defineTrackEase(0.45, 0, 0.55, 1),
  /** 整個窗往上離開 */
  leave: defineTrackEase(0.5, 0, 0.45, 1),
}

const { step, quadIn } = TRACK_EASE
const { settle, back, rise, fall, sway, leave } = CLAIM_CURVE

/** 可以按 Confirm、第一關的金幣掉進小豬（ms） */
const [READY_MS, FIRST_MS] = [220, 500]
/** 最晚多久要全部停好（ms），關數再多也不超過 */
const LIMIT_MS = 2500
/**
 * 前後兩關隔多久（ms）：
 * first → 第一關到第二關
 * fast、slow、fade → 之後最快多少、一開始多慢多少、多快變快
 * beforeLast、last → 最後兩關前再多停多久
 **/
const GAP = {
  first: 350,
  fast: 60,
  slow: 130,
  fade: 1.5,
  beforeLast: 60,
  last: 200,
}
/** 關數少時放慢：至少多久才全部停好（ms）、最多放慢幾倍 */
const FEW = { endMs: 1940, max: 1.7 }
/** 兩關隔不到這麼久（ms），小豬與金額就不再一關一個反應 */
const FAST_GAP_MS = 110

/** 等級牌：從清單哪裡彈出來、掉進小豬後離原位多遠、多大 */
const PLATE = {
  list: { x: -84, y: 142, scale: 0.3, tilt: -18 },
  pig: { x: -1, y: 156, scale: 0.4 },
}
/** 最後一關牌自己跳進去：多早起跳（ms）、放到多大 */
const LAST_PLATE = { jumpMs: 137, scale: 1.24 }
/** 從牌掉下來的金幣：從哪裡、掉多久（ms）、多大 */
const DROP = { y: -92, ms: 210, scale: 1.05 }
/** 金幣掉進小豬之後離懸著的位置多遠，整枚被豬背擋住 */
const COIN_IN = 46
/** 比 OK 的指尖離金幣懸著的位置多遠 */
const FINGER = { x: -20, y: -150 }

/** 小豬吃到最胖是幾倍 */
const FAT = 1.28
/** 小豬後面的光：第一關掉進去時、最後一關之前各多大、多亮 */
const GLOW = { from: 0.42, to: 0.66, opacity: 0.45, opacityTo: 0.85 }
/** 最後一關掉進去後多久炸開、炸開後多久全部停好（ms） */
const [BURST_LAG_MS, SETTLE_MS] = [60, 520]

/** 每加一次，金額脹多大、多久最大、多久收完（ms） */
const PUNCH = { scale: 1.14, upMs: 45, ms: 185 }
/** 接得很快時一路放大到多大 */
const SWELL = 1.08
/** 換成總額時脹多大、最寬到哪、多久最大、多久收完（ms） */
const LAND = { scale: 1.36, width: 366, upMs: 55, ms: 340 }

/** 一刻一刻的樣子 → 每一個屬性各一條軌道，沒寫到的那一刻維持上一刻的值 */
export const toClaimMotion = (frames: ClaimFrame[]): ClaimMotion => {
  const names = uniq(
    frames.flatMap(([, pose]) => Object.keys(pose) as (keyof ClaimPose)[]),
  )
  const toKeys = (name: keyof ClaimPose) => {
    let value = REST[name]
    return frames.map(([ms, pose, ease]): TrackKey => {
      const before = value
      value = pose[name] ?? before
      return value === before ? [ms, value] : [ms, value, ease]
    })
  }
  return Object.fromEntries(names.map((name) => [name, toKeys(name)]))
}

/**
 * 每一次掉進小豬在第幾毫秒：前面都是金幣，一關一枚；最後一次是牌自己跳進去。
 * 只領一關時也先掉一枚金幣，牌再跳進去，所以至少兩次
 */
const getBeats = (count: number) => {
  /** 第一關與最後一關各佔掉的時間：開場、炸開到停好 */
  const around = FIRST_MS + BURST_LAG_MS + SETTLE_MS
  const { first, fast, slow, fade, beforeLast, last } = GAP
  /** 第二關之後，每一關跟前一關隔多久 */
  const gaps = range(1, Math.max(count - 1, 1)).map((index) => {
    const left = count - 2 - index
    const more = left === 1 ? beforeLast : 0
    return fast + slow * Math.exp(-index / fade) + (left ? more : last)
  })
  /** 關數多時只壓縮中間，頭兩關與最後一關看得清 */
  const middle = gaps.slice(0, -1)
  const end = gaps.slice(-1)
  const room = LIMIT_MS - around - first - sum(end)
  const ratio = middle.length ? Math.min(1, room / sum(middle)) : 1
  const fitted = [first, ...middle.map((gap) => gap * ratio), ...end]
  /** 關數少時整段放慢幾倍；只有一關不用等，不放慢 */
  const stretch =
    count > 1 ? clamp((FEW.endMs - around) / sum(fitted), 1, FEW.max) : 1
  return fitted.reduce(
    (beats, gap) => [...beats, beats[beats.length - 1] + gap * stretch],
    [FIRST_MS],
  )
}

/** 牌在第幾毫秒換成第幾關的號碼：那一關的金幣從牌後面掉出來的那一刻 */
const getSwaps = (beats: number[]) =>
  beats.map((at, index) => (index ? at - DROP.ms : 0))

/** 一塊牌停在上面，每一關換一次號碼；換到最後一關才自己跳進去 */
const holdPlate = (beats: number[], swaps: number[]): ClaimFrame[] => {
  const last = beats.length - 1
  const lastAt = beats[last]
  const { jumpMs, scale } = LAST_PLATE
  const pops = swaps.slice(1, last).flatMap((at, index): ClaimFrame[] => {
    if (swaps[index + 2] - at < FAST_GAP_MS) return []
    return [
      [at, {}],
      [at + 40, { scale: 1.1 }, settle],
      [at + 105, { scale: 1 }, sway],
    ]
  })
  return [
    [100, { ...PLATE.list, opacity: 0 }],
    [150, { opacity: 1 }],
    [270, { x: 0, y: -8, scale: 1, tilt: 3 }, rise],
    [340, { y: 0, tilt: 0 }, sway],
    ...pops,
    [swaps[last], {}],
    [lastAt - jumpMs, { scale, y: -10 }, settle],
    [lastAt, PLATE.pig, fall],
    [lastAt + 2, { opacity: 0 }, step],
  ]
}

/** 牌上的號碼從 from 看得到，到 to 換成下一關；最後一關不用換 */
const showLevel = (from: number, to?: number): ClaimFrame[] => [
  [0, { opacity: from ? 0 : 1 }],
  [Math.max(from, 1), { opacity: 1 }, step],
  ...(to ? [[to, { opacity: 0 }, step] satisfies ClaimFrame] : []),
]

/** 牌下面掉出一枚金幣，在 at 那一刻掉進小豬 */
const dropCoin = (at: number): ClaimFrame[] => [
  [at - DROP.ms, { y: DROP.y, scale: DROP.scale * 0.7, opacity: 0 }],
  [at - DROP.ms + 30, { opacity: 1 }],
  [at, { y: COIN_IN, scale: DROP.scale }, quadIn],
  [at + 2, { opacity: 0 }, step],
]

/** 小豬：彈到定位 → 每吃一關胖一點 → 最後一口壓扁 → 炸開，彈回原本大小 */
const buildPig = (beats: number[], burstAt: number): ClaimFrame[] => {
  const lastAt = beats[beats.length - 1]
  let bouncedAt = 0
  const eating = beats.slice(0, -1).flatMap((at, index): ClaimFrame[] => {
    if (at - bouncedAt < FAST_GAP_MS) return []
    bouncedAt = at
    const scale = 1 + ((FAT - 1) * (index + 1)) / beats.length
    return [
      [at, {}],
      [at + 40, { scaleX: 1.08, scaleY: 0.88 }, settle],
      [at + FAST_GAP_MS - 2, { scale, scaleX: 1, scaleY: 1 }, sway],
    ]
  })
  return [
    [0, { opacity: 0, y: 60, scale: 0.5 }],
    [70, { opacity: 1 }],
    [220, { y: 0, scale: 1 }, back],
    ...eating,
    [lastAt, {}],
    [burstAt, { scale: FAT, scaleX: 1.16, scaleY: 0.8 }, settle],
    [burstAt + 95, { scale: 1, scaleX: 0.93, scaleY: 1.13 }, rise],
    [burstAt + 185, { scaleX: 1.04, scaleY: 0.96 }, sway],
    [burstAt + 280, { scaleX: 1, scaleY: 1 }, sway],
  ]
}

/** 小豬後面的光：越吃越大 → 炸開 */
const buildBeam = (beats: number[], burstAt: number): ClaimFrame[] => {
  const [firstAt] = beats
  const lastAt = beats[beats.length - 1]
  return [
    [firstAt, { opacity: 0, scale: GLOW.from * 0.6 }],
    [firstAt + 100, { opacity: GLOW.opacity, scale: GLOW.from }, settle],
    [lastAt, { opacity: GLOW.opacityTo, scale: GLOW.to }],
    [burstAt, { scale: GLOW.from }, sway],
    [burstAt + 60, { opacity: 1 }],
    [burstAt + 300, { scale: 1 }, settle],
  ]
}

/** 從小豬背後炸出來：從 from 的樣子開始，花 ms 那麼久到定位 */
const burstOut = (
  at: number,
  ms: number,
  from: Partial<ClaimPose>,
): ClaimFrame[] => [
  [at, { opacity: 0, ...from }],
  [at + 60, { opacity: 1 }],
  [at + ms, { x: 0, y: 0, scale: 1, tilt: 0 }, back],
]

/** 從第幾次起接得很快，都不快就是 -1 */
const findFast = (beats: number[]) =>
  beats.slice(1).findIndex((at, index) => at - beats[index] < FAST_GAP_MS)

/** 金額的每一個字：停在哪個數字、排在哪、出現了沒，都在掉進小豬的那一刻一起換 */
const buildChars = (totals: number[], beats: number[]) => {
  const last = totals.length - 1
  const chars = getClaimChars(totals[last])
  // 換得很快時每個數字一樣寬，旁邊的字才不會抖；停下來才用設計稿的字距
  const isRolling = findFast(beats) >= 0
  const frames = totals.map((total, index) => ({
    ms: beats[index],
    text: getClaimChars(total),
    xs: getClaimCharXs(total, isRolling && index < last),
  }))
  return chars.map((char, index): ClaimMotion => {
    /** 這一格對到第幾個字；₱ 永遠是第一個，其他的從右邊數 */
    const find = (text: string[]) =>
      index ? text.length - chars.length + index : 0
    const shown = frames.filter(({ text }) => find(text) >= (index ? 1 : 0))
    const [{ ms: showAt }] = shown
    const x = shown.map(({ ms, text, xs }): TrackKey => [
      ms,
      xs[find(text)],
      step,
    ])
    const opacity: TrackKey[] = [
      [0, showAt > beats[0] ? 0 : 1],
      [showAt, 1, step],
    ]
    if (!/\d/.test(char)) return { x, opacity }
    const digit = shown.map(({ ms, text }): TrackKey => [
      ms,
      Number(text[find(text)]),
      step,
    ])
    return { x, opacity, digit }
  })
}

/** 換成總額時脹到多大；太長的整組已經先縮小 */
const getLandScale = (amount: number) =>
  Math.min(
    LAND.scale,
    LAND.width / (getClaimAmountWidth(amount) * getClaimAmountScale(amount)),
  )

/** 整組金額：第一關掉進去時出現 → 慢的每一關脹一下 → 快的一路放大 → 換成總額時脹最大 */
const buildAmount = (amount: number, beats: number[]): ClaimFrame[] => {
  const last = beats.length - 1
  const fastFrom = findFast(beats)
  const punches = beats.slice(0, last).flatMap((at, index): ClaimFrame[] => {
    const gap = beats[index + 1] - at
    /** 最後一枚金幣：一路放大到這裡為止 */
    const isEnd = index === last - 1
    if (index === fastFrom) return [[at, {}]]
    if (fastFrom >= 0 && index > fastFrom && !isEnd) return []
    return [
      [at, isEnd && fastFrom >= 0 ? { scale: SWELL } : {}],
      [at + PUNCH.upMs, { scale: PUNCH.scale }, settle],
      [at + Math.min(PUNCH.ms, gap - 1), { scale: 1 }, sway],
    ]
  })
  return [
    [beats[0] - 1, { opacity: 0 }],
    [beats[0], { opacity: 1 }, step],
    ...punches,
    [beats[last], {}],
    [beats[last] + LAND.upMs, { scale: getLandScale(amount) }, settle],
    [beats[last] + LAND.ms, { scale: 1 }, back],
  ]
}

/** 打開窗的完整時間表：小豬先到 → 一關掉一枚金幣 → 最後一關牌跳進去，把整張海報炸出來 */
export const buildClaimOpen = (rewards: ClaimReward[]): ClaimWindowPlan => {
  const beats = getBeats(rewards.length)
  const swaps = getSwaps(beats)
  /** 每一次掉進去後一共多少 */
  const totals = beats.map((_, index) =>
    sumBy(rewards.slice(0, index + 1), "amount"),
  )
  const lastAt = beats[beats.length - 1]
  const burstAt = lastAt + BURST_LAG_MS

  const frames: Record<string, ClaimFrame[]> = {
    pig: buildPig(beats, burstAt),
    button: [
      [20, { opacity: 0, y: 24 }],
      [100, { opacity: 1 }],
      [220, { y: 0 }, settle],
    ],
    list: [
      [40, { opacity: 0, x: -34, y: 26, scale: 0.6, tilt: -26 }],
      [100, { opacity: 1 }],
      [240, { x: 0, y: 0, scale: 1, tilt: 0 }, back],
      [burstAt, {}],
      [burstAt + 90, { y: -10, tilt: -6 }, rise],
      [burstAt + 210, { y: 0, tilt: 0 }, fall],
    ],
    corner: [
      [60, { opacity: 0 }],
      [220, { opacity: 1 }],
    ],
    amount: buildAmount(totals[totals.length - 1], beats),
    beam: buildBeam(beats, burstAt),
    girls: burstOut(burstAt + 10, 300, { y: 20, scale: 0.3 }),
    coins: burstOut(burstAt + 20, 280, { scale: 0.3 }),
    cityLeft: burstOut(burstAt + 50, 260, { x: 70, y: 20, scale: 0.4 }),
    cityRight: burstOut(burstAt + 50, 260, { x: -70, y: 20, scale: 0.4 }),
    palmLeft: burstOut(burstAt + 60, 300, {
      x: 46,
      y: 70,
      scale: 0.35,
      tilt: 34,
    }),
    palmRight: burstOut(burstAt + 80, 300, {
      x: -50,
      y: 90,
      scale: 0.35,
      tilt: -34,
    }),
    titleTop: burstOut(burstAt + 160, 240, { y: 50, scale: 0.45 }),
    titleMain: burstOut(burstAt + 185, 240, { y: 40, scale: 0.45 }),
    won: [
      [burstAt + 170, { opacity: 0, x: 200 }],
      [burstAt + 230, { opacity: 1 }],
      [burstAt + 390, { x: -5 }, settle],
      [burstAt + 460, { x: 0 }, sway],
    ],
    starRing: [
      [burstAt + 230, { opacity: 0, scale: 0.4 }],
      [burstAt + 260, { opacity: 1 }],
      [burstAt + 320, { scale: 2.2, tilt: 45 }, settle],
      [burstAt + 480, { scale: 1, tilt: 0 }, sway],
    ],
    coin: [
      [burstAt + 240, { ...FINGER, scale: 0.3, tilt: -30, opacity: 0 }],
      [burstAt + 290, { scale: 0.8, opacity: 1 }, settle],
      [burstAt + 430, { x: 0, y: 5, scale: 1, tilt: 8 }, fall],
      [burstAt + 475, { y: -4, tilt: -3 }, settle],
      [burstAt + SETTLE_MS, { y: 0, tilt: 0 }, sway],
    ],
    starLeft: [
      [burstAt + 300, { opacity: 0 }],
      [burstAt + 400, { opacity: 1 }],
    ],
    starRight: [
      [burstAt + 360, { opacity: 0 }],
      [burstAt + 460, { opacity: 1 }],
    ],
    levels: holdPlate(beats, swaps),
  }

  return {
    motions: mapValues(frames, toClaimMotion),
    drops: beats.slice(0, -1).map((at) => toClaimMotion(dropCoin(at))),
    levels: rewards.map((_, index) =>
      toClaimMotion(
        showLevel(
          swaps[index],
          index < rewards.length - 1 ? swaps[index + 1] : undefined,
        ),
      ),
    ),
    chars: buildChars(totals, beats),
    readyAt: READY_MS,
    lastAt,
    endAt: burstAt + SETTLE_MS,
  }
}

/** 還沒加完就按 Confirm：直接換成總額，停多久讓人看到再離開（ms） */
export const CLAIM_EARLY_MS = 150
/** 海報已經炸開才按 Confirm：剩下的用幾倍速度站好 */
export const CLAIM_HURRY_RATE = 3

/** 還沒加完就按 Confirm：金額換成總額，小豬壓一下，海報不炸出來；now 是按下去那一刻 */
export const buildClaimEarly = (
  { motions }: ClaimWindowPlan,
  amount: number,
  now: number,
): Record<string, ClaimMotion> => {
  const read = (track: TrackKey[] = [[0, 1]]) => readTrack(track)(now)
  const { pig, beam } = motions
  const frames: Record<string, ClaimFrame[]> = {
    pig: [
      [0, { scale: read(pig.scale) }],
      [50, { scale: FAT, scaleX: 1.14, scaleY: 0.82 }, settle],
      [CLAIM_EARLY_MS, { scaleX: 1, scaleY: 1 }, sway],
    ],
    beam: [
      [0, { opacity: read(beam.opacity), scale: read(beam.scale) }],
      [60, { opacity: GLOW.opacityTo, scale: GLOW.to }, settle],
    ],
    amount: [
      [0, {}],
      [50, { scale: getLandScale(amount) }, settle],
      [CLAIM_EARLY_MS, { scale: 1 }, sway],
    ],
  }
  /** 海報上還沒出來的都繼續藏著 */
  const hidden = omit(motions, "button", "list", "corner")
  return {
    ...mapValues(hidden, (): ClaimMotion => ({ opacity: [[0, 0]] })),
    ...mapValues(frames, toClaimMotion),
  }
}

/** 按 Confirm 之後窗多久走完（ms） */
export const CLAIM_LEAVE_MS = 400
/** 按 Confirm：整個窗先沉一下再往上離開（px） */
export const CLAIM_LEAVE_Y: TrackKey[] = [
  [0, 0],
  [64, 8, rise],
  [CLAIM_LEAVE_MS, -640, leave],
]
