import {
  cutTrack,
  defineTrackEase,
  TRACK_EASE,
  type TrackEase,
  type TrackKey,
} from "../../../../tracks"
import {
  CLAIM_ALL_ROLL_STEPS,
  type ClaimAllAsk,
  getClaimAllSpot,
} from "../../constants"
import { buildFailedPlan } from "../../plans/common"
import type {
  ClaimAllMotion,
  ClaimAllPlan,
  ClaimAllScene,
} from "../../plans/types"
import { mapValues, mergeWith, range } from "lodash"

const { step, out, inOut } = TRACK_EASE

/** 新做法共用的曲線 */
export const CLAIM_ALL_EASE = {
  /** 一動就快，慢慢停 */
  quick: defineTrackEase(0.2, 0.8, 0.2, 1),
  /** 衝過頭一點再回來 */
  back: defineTrackEase(0.34, 1.56, 0.64, 1),
}

/** 按鈕按下去：縮到多小、變多淡、各多久；多久之後才輪到結果（ms） */
const PRESS = { scale: 0.94, ms: 90, opacity: 0.72, dimMs: 160 }
/** 等多久還沒回來，才開始有在等的動作（ms） */
export const CLAIM_ALL_WAIT_FROM_MS = 350
/** 領到之後多久當作按下 CONFIRM：先看清楚窗；每一種都一樣，收窗那段才比得出來（ms） */
export const CLOSE_LAG_MS = 2400
/** 按下 CONFIRM 後多久算全部播完（ms） */
const END_LAG_MS = 1000
/** CONFIRM 按下去：縮到多小、按下多久、放開多久（ms） */
export const CONFIRM = { scale: 0.94, downMs: 80, upMs: 100 }
/** 沒領到：左右晃的位移（px）、多久（ms） */
const SHAKE = { x: [0, -5, 4, -3, 2.5, -1.2, 0], ms: 360 }
/** 提示從下面多遠浮上來（px）、多久（ms） */
const TOAST = { y: 10, ms: 180 }
/** 看板的金額脹多大、最寬到哪（px）、多久（ms） */
const PUNCH = { scale: 1.3, width: 186, ms: 320 }
/** 兩層壓暗分幾段交接 */
const DARK_STEPS = 4
/** 提早按 CONFIRM 時，開窗剩下的部分用幾倍速走完 */
export const RUSH_RATE = 12

/** 每一種新做法都一樣的規則，給開發看 */
export const CLAIM_ALL_SHARED_RULE = `- 按下領取全部：按鈕縮到 ${PRESS.scale}、變淡到 ${PRESS.opacity}，維持到結果回來；結果再快也要等到 ${PRESS.dimMs}
- 等超過 ${CLAIM_ALL_WAIT_FROM_MS} 才開始有在等的動作，不管等多久都照同一套重複，結果一回來就停
- 沒領到包含逾時、活動結束：不開窗，按鈕彈回來可以再按，同一刻跳提示
- 窗一開 CONFIRM 就在上面，不必等金額演完；提早按的話，開窗剩下的部分用 ${RUSH_RATE} 倍速走完再關窗
- 窗的圖與數字圖在進頁面時就先載好，不要等按下去才抓
- 看板不在畫面上時，窗開著的時候先在後面捲到看得見
- 看板原本就有錢時，送過去的是這一次領到的，看板從原本的數往上加，加完才算錢進看板
- 金額太長時整組等比縮小，位置不變`

/** 窗要拆成幾層，給開發看 */
export const CLAIM_ALL_SPLIT_RULE = `- 窗的圖與金額是分開的兩層，各走各的時間表；不要把金額放進圖那一層，位移會算兩次`

/** 兩層壓暗怎麼交接，給開發看 */
export const CLAIM_ALL_SWAP_RULE = `- 兩層壓暗交接時旁邊不能忽明忽暗：讓出來的那一層 = 1 −（1 − 旁邊多暗）÷（1 − 正在加深的那一層）`

/** 一段時間表改成從某一刻開始 */
export const startTrack = (at: number, keys: TrackKey[]): TrackKey[] =>
  keys.map(([ms, value, ease]) => [at + ms, value, ease])

type PulseOptions = {
  /** 脹到多大 */
  to: number
  /** 一共多久（ms） */
  ms: number
  /** 走到幾成時最大 */
  peak?: number
  /** 脹起來與收回來的曲線 */
  ease?: TrackEase
}

/** 脹一下再回到原本大小 */
export const pulseTrack = (
  at: number,
  { to, ms, peak = 0.4, ease = inOut }: PulseOptions,
) =>
  startTrack(at, [
    [0, 1],
    [ms * peak, to, ease],
    [ms, 1, ease],
  ])

/** 往上跳一下再落回來 */
export const hopTrack = (at: number, height: number, ms = 280) =>
  startTrack(at, [
    [0, 0],
    [ms * 0.35, -height, out],
    [ms, 0, inOut],
  ])

/** 從某一刻起，每隔一段時間重複同一個小動作，直到 until */
export const repeatTrack = (
  keys: TrackKey[],
  { from, every, until }: { from: number; every: number; until: number },
): TrackKey[] => [
  [0, keys[0][1]],
  ...range(Math.ceil(Math.max(until - from, 0) / every)).flatMap((round) =>
    startTrack(from + every * round, keys),
  ),
]

type SwapDarkOptions = {
  /** 從哪一刻開始換、換多久（ms） */
  at: number
  ms: number
  /** 兩層都蓋到的地方，換之前與換完各多暗 */
  from: number
  to: number
}

/** 兩層壓暗交接：一層慢慢加深，另一層剛好讓出來，兩層都蓋到的地方亮度不會跳 */
export const swapClaimAllDark = ({ at, ms, from, to }: SwapDarkOptions) => {
  const rows = range(DARK_STEPS + 1).map((index) => {
    const done = index / DARK_STEPS
    const coming = to * done
    const around = from + (to - from) * done
    return {
      ms: at + ms * done,
      coming,
      leaving: 1 - (1 - around) / (1 - coming),
    }
  })
  return {
    /** 加深的那一層 */
    coming: rows.map((row): TrackKey => [row.ms, row.coming]),
    /** 讓出來的那一層 */
    leaving: rows.map((row): TrackKey => [row.ms, row.leaving]),
  }
}

/** 同一條軌道的前後兩段接起來，其他的照一般合併 */
const joinTracks = (before: unknown, after: unknown) =>
  Array.isArray(before) && Array.isArray(before[0]) && Array.isArray(after)
    ? [...before, ...after]
    : undefined

/** 前後幾段接成一段 */
export const joinClaimAllScenes = (...scenes: ClaimAllScene[]) =>
  scenes.reduce<ClaimAllScene>(
    (joined, scene) => mergeWith(joined, scene, joinTracks),
    { parts: {} },
  )

/** 每一條軌道都停在某一刻的樣子 */
const cutMotion = (motion: ClaimAllMotion, ms: number): ClaimAllMotion =>
  mapValues(motion, (keys) => keys && cutTrack(keys, ms))

/** 等的那一段停在結果回來的那一刻 */
const cutWaiting = (
  { parts, digits, cards }: ClaimAllScene,
  ms: number,
): ClaimAllScene => ({
  parts: mapValues(parts, (motion) => motion && cutMotion(motion, ms)),
  digits: digits?.map((motion) => cutMotion(motion, ms)),
  cards: cards?.map((motion) => cutMotion(motion, ms)),
})

/** 按下領取全部 → 按鈕縮小變淡 */
export const pressClaimAll = (): ClaimAllMotion => ({
  scale: [
    [0, 1],
    [PRESS.ms, PRESS.scale, CLAIM_ALL_EASE.quick],
  ],
  opacity: [
    [0, 1],
    [PRESS.dimMs, PRESS.opacity],
  ],
})

/** 沒領到 → 按鈕彈回原樣 */
export const releaseClaimAll = (at: number): ClaimAllMotion => ({
  scale: [[at + 220, 1, CLAIM_ALL_EASE.back]],
  opacity: [[at + 120, 1]],
})

/** 沒領到 → 左右晃一下 */
export const shakeClaimAll = (at: number): TrackKey[] =>
  SHAKE.x.map((x, index) => [at + (SHAKE.ms * index) / (SHAKE.x.length - 1), x])

/** 窗到了某一刻才在畫面上 */
export const showClaimAll = (at: number): TrackKey[] => [
  [0, 0],
  [at, 1, step],
]

/** 三張任務卡與入口在同一刻換成已領，待領金額歸零 */
export const settleClaimAll = (at: number): ClaimAllScene => {
  const done: TrackKey[] = [
    [0, 0],
    [at, 1, step],
  ]
  return {
    parts: { unclaimed: { row: emptyClaimAll(at) } },
    done,
    cards: range(3).map(() => ({ done })),
  }
}

/** 待領金額在某一刻變成 0 */
export const emptyClaimAll = (at: number): TrackKey[] => [
  [0, 0],
  [at, CLAIM_ALL_ROLL_STEPS, step],
]

/** 看板的金額脹多大：太長的脹小一點，不會蓋到旁邊 */
export const getClaimAllPunch = (amount: number) =>
  Math.min(PUNCH.scale, PUNCH.width / getClaimAllSpot(amount, "total").width)

/** 飛到看板的金額在同一刻換成看板自己的字：看板的舊金額先淡掉 → 換上新的 → 脹一下 */
export const landClaimAll = (at: number, amount: number): ClaimAllScene => ({
  parts: {
    amount: {
      opacity: [
        [at - 1, 1],
        [at, 0, step],
      ],
    },
    total: {
      opacity: [
        [at - 110, 1],
        [at - 50, 0],
        [at - 1, 0],
        [at, 1, step],
      ],
      row: emptyClaimAll(at),
      scale: pulseTrack(at, {
        to: getClaimAllPunch(amount),
        ms: PUNCH.ms,
        peak: 0.23,
        ease: out,
      }),
    },
  },
})

/** 按 CONFIRM 的那一下 */
const pressConfirm = (at: number): ClaimAllScene => ({
  parts: {
    confirm: {
      scale: [
        [at - CONFIRM.downMs, 1],
        [at, CONFIRM.scale, CLAIM_ALL_EASE.quick],
        [at + CONFIRM.upMs, 1, CLAIM_ALL_EASE.quick],
      ],
    },
  },
})

type ClaimAllWayOptions = {
  /** 按下去之後一直等，直到 until；停在哪由外面切，不用自己收 */
  wait: (until: number, shares: number[]) => ClaimAllScene
  /** 領到 → 窗開好；waiting 是等到那一刻的樣子 */
  open: (at: number, shares: number[], waiting: ClaimAllScene) => ClaimAllScene
  /** 按 CONFIRM → 關窗、錢進看板 */
  close: (at: number, shares: number[]) => ClaimAllScene
  /** 沒領到 → 回到原樣 */
  fail: (at: number, shares: number[]) => ClaimAllScene
  /** 領到後多久看到總額、多久可以按 CONFIRM；按下 CONFIRM 後多久錢進看板、多久可以開下一個窗、多久全部播完（ms） */
  lags: {
    read: number
    confirm: number
    credit: number
    next: number
    end?: number
  }
  /** 領到後多久當作按下 CONFIRM（ms） */
  closeLag?: number
}

/** 等 → 開窗 → 關窗，或沒領到，接成一種做法的完整時間表 */
export const defineClaimAllWay =
  ({
    wait,
    open,
    close,
    fail,
    lags,
    closeLag = CLOSE_LAG_MS,
  }: ClaimAllWayOptions) =>
  ({ replyMs, shares, isClaimed }: ClaimAllAsk): ClaimAllPlan => {
    const goAt = Math.max(replyMs, PRESS.dimMs)
    const waiting = cutWaiting(wait(goAt, shares), goAt)
    if (!isClaimed) {
      const toast: TrackKey[] = [
        [goAt, TOAST.y],
        [goAt + TOAST.ms, 0, CLAIM_ALL_EASE.quick],
      ]
      const scene = joinClaimAllScenes(waiting, fail(goAt, shares), {
        parts: { toast: { y: toast } },
      })
      return { ...scene, ...buildFailedPlan(goAt, scene.parts) }
    }
    const closeAt = goAt + closeLag
    return {
      ...joinClaimAllScenes(
        waiting,
        open(goAt, shares, waiting),
        pressConfirm(closeAt),
        close(closeAt, shares),
      ),
      readAt: goAt + lags.read,
      confirmAt: goAt + lags.confirm,
      closeAt,
      creditAt: closeAt + lags.credit,
      nextAt: closeAt + lags.next,
      endAt: closeAt + (lags.end ?? END_LAG_MS),
    }
  }
