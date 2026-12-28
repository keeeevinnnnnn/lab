import {
  cutTrack,
  defineTrackEase,
  swayTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import { type Game, GAME_CELL_COUNT, type GameAsk } from "../../constants"
import {
  GAME_PANEL_SEEN_MS,
  GAME_TAIL_MS,
  getGameSpot,
  hideGameTrack,
  showGameTrack,
} from "../../plans/common"
import type {
  GameCellPlan,
  GameItemMotion,
  GameMotion,
  GamePlan,
} from "../../plans/types"
import { orderBy, range } from "lodash"

const { out, inOut, step } = TRACK_EASE

/** 遊戲列表用的曲線 */
export const GAME_EASE = {
  /** 很快到位，慢慢停 */
  settle: defineTrackEase(0.22, 1, 0.36, 1),
  /** 越來越快地離開 */
  leave: defineTrackEase(0.5, 0, 0.9, 0.4),
  /** 衝過頭一點再回來 */
  pop: defineTrackEase(0.3, 1.5, 0.5, 1),
}

/** 點下去的當下整格縮到多小、多久（ms） */
export const GAME_PRESS = { scale: 0.96, ms: 110 }
/** 放開回到原本大小要多久（ms） */
const RELEASE_MS = 260
/** 沒有對應遊戲的那幾格：往右或往下一格晚多久、縮到多小、多久離開（ms） */
const SHRINK = { step: 12, scale: 0.6, ms: 150 }
/** 底板：等多久才出現、出現了至少留多久、亮回來要多久（ms） */
export const GAME_PLATE = { at: 300, minMs: 300, wakeMs: 100 }
/** 底板由上往下每一排多濃，第四排不出現 */
const PLATE_ROWS = [1, 0.6, 0.3, 0]
/** 空膠囊多濃 */
export const GAME_PLATE_PILL = 0.4
/** 第一次進頁面，底板一排排浮上來：下一排晚多久、多遠（px）、從多小、多久、淡入多久（ms） */
const PLATE_RISE = { row: 40, y: 14, scale: 0.94, ms: 260, fadeMs: 70 }
/** 底板的圖示輪流亮：暗、亮，半輪多久、往右或往下一格晚多久（ms） */
const GLOW = { low: 0.35, high: 0.95, halfMs: 550, step: 90 }
/** 前三名的徽章一起點一下：多大、去、整個多久（ms） */
const NUDGE = { scale: 1.22, upMs: 105, ms: 300 }
/** 沒有遊戲的圖：等格子縮完、從多小、多低（px）、多久、淡入多久（ms） */
const EMPTY = { lag: 190, scale: 0.86, y: 16, ms: 320, fadeMs: 90 }
/** 徽章的一半（px），從左上角放大縮小時換算位移用 */
const BADGE_HALF = { x: 25, y: 12 }
/** 上一類的膠囊淡掉要多久（ms） */
const DRAIN_MS = 180
/** 晚到的封面落進框裡要多久（ms） */
export const GAME_COVER_LAND_MS = 220
/** 晚到的封面：從多大、淡入多久（ms） */
const LATE_COVER = { scale: 1.06, fadeMs: 80 }

/** 底板三排各多濃，寫成字 */
const PLATE_ROWS_TEXT = PLATE_ROWS.filter(Boolean)
  .map((value) => `${value * 100}%`)
  .join("、")

/** 還沒拿到遊戲時怎麼做，給開發看的規則；每一種新做法都一樣 */
export const GAME_WAIT_RULE = `- 點分類的當下，整格縮到 ${GAME_PRESS.scale}（${GAME_PRESS.ms}），從這一刻起上一類不能點
- ${GAME_PLATE.at} 以內拿到：直接換，不出底板；不到 ${GAME_PRESS.ms} 就拿到，等縮完再換
- 超過 ${GAME_PLATE.at}：換成底板，中間放這一類的圖示，一暗一亮 ${GLOW.halfMs * 2} 一輪，往右或往下一格晚 ${GLOW.step}。由上往下三排 ${PLATE_ROWS_TEXT}，不假裝知道有幾款；徽章收起來，膠囊淡到 ${GAME_PLATE_PILL * 100}%
- 底板出現了至少留 ${GAME_PLATE.minMs}：就算 ${GAME_PLATE.at + 1} 就拿到，也等到 ${GAME_PLATE.at + GAME_PLATE.minMs} 才換上
- 第一次進頁面：面板看得見（${GAME_PANEL_SEEN_MS}）之後才開始，超過也是先出底板
- 封面圖還沒下載好的那一格：先放底板，比例和金額照樣出來；圖到了那一格自己補上，不擋其他格。下載失敗就放預設封面，一樣的補法
- 換過去的遊戲比較少，或這一類沒有遊戲：多的格子用 ${SHRINK.ms} 縮到 ${SHRINK.scale} 倍、淡掉（${GAME_EASE.leave.text}），往右或往下一格晚 ${SHRINK.step}
- 沒有遊戲的圖等格子縮完才冒出來，拿到後 ${EMPTY.lag}
- 連點好幾個分類：只認最後一次，前面的結果回來不畫；選中底從目前那一顆出發
- 捲到下面才換分類：拿看得到的那幾格當舊的來換，同一刻捲回最上面
- 縮放都以自己的正中間為準。徽章另外帶一點位移，看起來才是從左上角放大，不會凸出卡片
- 捲動區的上方和左右要多留 16，不然放大的時候會被切掉
- 系統設定減少動態：全部直接換掉，不播`

/** 前三名怎麼挑，給開發看的規則 */
export const GAME_TOP_RULE = `- 前三名照比例挑，不照位置：後台可以手動調順序，排第一格的不一定最高；比例一樣就取前面那一款
- 每一類只在第一次看到時強調前三名，換回看過的分類就不再強調`

type GameWait = {
  /** 新的一批什麼時候進來（ms） */
  startAt: number
  /** 等太久，換成了底板 */
  isSlow: boolean
}

/** 等到什麼時候：很快拿到就直接換；等太久就先出底板，出了就至少留一段 */
export const getGameWait = ({ moment, replyMs }: GameAsk): GameWait => {
  if (replyMs > GAME_PLATE.at)
    return {
      startAt: Math.max(replyMs, GAME_PLATE.at + GAME_PLATE.minMs),
      isSlow: true,
    }
  return {
    startAt:
      moment === "enter"
        ? GAME_PANEL_SEEN_MS
        : Math.max(replyMs, GAME_PRESS.ms),
    isSlow: false,
  }
}

/** 第幾格 → 對角線上第幾波，左上角是 0 */
export const getGameWave = (index: number) => {
  const { row, col } = getGameSpot(index)
  return row + col
}

/** 比例最高的三款在第幾格 */
export const getGameTopThree = (games: Game[]) =>
  new Set(
    orderBy(range(games.length), (index) => games[index].rate, "desc").slice(
      0,
      3,
    ),
  )

/** 徽章從左上角放大縮小，不會凸出卡片的左邊與上面 */
export const scaleGameBadge = (keys: TrackKey[]) => {
  const shift = (half: number) =>
    keys.map(([ms, scale, ease]): TrackKey => [ms, half * (scale - 1), ease])
  return {
    scale: keys,
    x: shift(BADGE_HALF.x),
    y: shift(BADGE_HALF.y),
  } satisfies GameItemMotion
}

/** 前三名的徽章點一下 */
export const nudgeGameBadge = (at: number): TrackKey[] => [
  [at, 1],
  [at + NUDGE.upMs, NUDGE.scale, inOut],
  [at + NUDGE.ms, 1, inOut],
]

/** 前三名點一下要多久（ms） */
export const GAME_NUDGE_MS = NUDGE.ms

/** 整格的大小：點下去縮一點 → 換上的那一刻回來 */
export const pressGameCell = (at: number): TrackKey[] => [
  [0, 1],
  [GAME_PRESS.ms, GAME_PRESS.scale, out],
  [at, GAME_PRESS.scale],
  [at + RELEASE_MS, 1, GAME_EASE.settle],
]

/** 換上來的那一張接著縮小的大小回來 */
export const releaseGameCell = (at: number): TrackKey[] => [
  [at, GAME_PRESS.scale],
  [at + RELEASE_MS, 1, GAME_EASE.settle],
]

/** 沒有對應遊戲的那一格：縮小離開 */
export const shrinkGameCell = (index: number, startAt: number) => {
  const at = startAt + getGameWave(index) * SHRINK.step
  return {
    opacity: [
      [at, 1],
      [at + SHRINK.ms, 0, GAME_EASE.leave],
    ],
    scale: [
      [0, 1],
      [GAME_PRESS.ms, GAME_PRESS.scale, out],
      [at, GAME_PRESS.scale],
      [at + SHRINK.ms, SHRINK.scale, GAME_EASE.leave],
    ],
  } satisfies GameItemMotion
}

/** 等的時候這一格的底板多濃 */
export const getGamePlateOpacity = (index: number, { isSlow }: GameWait) =>
  isSlow ? (PLATE_ROWS[getGameSpot(index).row] ?? 0) : 1

type PlateOptions = {
  /** 第幾格 */
  index: number
  /** 等到什麼時候 */
  wait: GameWait
  /** 這一格有沒有遊戲 */
  hasGame: boolean
  /** 被封面蓋滿的時刻（ms） */
  coveredAt: number
  /** 等到的那一刻底板多濃，沒給就是這一排平常的濃度 */
  low?: number
  /** 整張遊戲直接蓋上來，底板不用先亮回來 */
  isBuried?: boolean
}

/** 底板從 startAt 起：有遊戲的亮回來，被封面蓋滿就收掉；沒有的縮小離開 */
export const endGamePlate = ({
  index,
  wait,
  hasGame,
  coveredAt,
  low = getGamePlateOpacity(index, wait),
  isBuried,
}: PlateOptions) => {
  const { startAt, isSlow } = wait
  const leaveAt = startAt + getGameWave(index) * SHRINK.step
  const wake: TrackKey[] = [
    [startAt, low],
    [startAt + GAME_PLATE.wakeMs, 1, out],
  ]
  if (hasGame)
    return {
      opacity: [...(isSlow && !isBuried ? wake : []), [coveredAt, 0, step]],
      scale: [],
    } satisfies GameItemMotion
  return {
    opacity: [
      [leaveAt, low],
      [leaveAt + SHRINK.ms, 0, GAME_EASE.leave],
    ],
    scale: [
      [leaveAt, 1],
      [leaveAt + SHRINK.ms, SHRINK.scale, GAME_EASE.leave],
    ],
  } satisfies GameItemMotion
}

/** 第一次進頁面，這一格跟著自己那一排浮上來；opacity 是浮上來之後多濃 */
export const riseGameCell = (index: number, opacity = 1) => {
  const at = GAME_PLATE.at + getGameSpot(index).row * PLATE_RISE.row
  return {
    opacity: [
      [at, 0],
      [at + PLATE_RISE.fadeMs, opacity],
    ],
    y: [
      [at, PLATE_RISE.y],
      [at + PLATE_RISE.ms, 0, GAME_EASE.settle],
    ],
    scale: [
      [at, PLATE_RISE.scale],
      [at + PLATE_RISE.ms, 1, GAME_EASE.settle],
    ],
  } satisfies GameItemMotion
}

/** 第一次進頁面的底板：一排排浮上來 → 等 → 亮回來或離開 */
export const risePlate = (options: PlateOptions) => {
  const { index, wait } = options
  const { opacity, y, scale } = riseGameCell(
    index,
    getGamePlateOpacity(index, wait),
  )
  const end = endGamePlate(options)
  const [leave, ...shrink] = end.scale
  return {
    opacity: [...opacity, ...end.opacity],
    y,
    // 還沒浮到位就要離開 → 從當下的大小接著縮
    scale: leave ? [...cutTrack(scale, leave[0]), ...shrink] : scale,
  } satisfies GameItemMotion
}

type UnderPlateOptions = PlateOptions & {
  /** 上一類從哪一刻開始露出底板（ms） */
  seenAt: number
  /** 換上來的那一張幾時開始（ms） */
  swapAt: number
}

/** 換分類的底板：墊在上一類下面 → 上一類走了就露出來 → 亮回來或離開 */
export const underPlate = ({
  seenAt,
  swapAt,
  ...options
}: UnderPlateOptions) => {
  const { index, wait, hasGame } = options
  return {
    opacity: [
      [0, 0],
      [seenAt, getGamePlateOpacity(index, wait), step],
      ...endGamePlate(options).opacity,
    ],
    scale: hasGame
      ? pressGameCell(swapAt)
      : shrinkGameCell(index, wait.startAt).scale,
  } satisfies GameItemMotion
}

/** 底板上的圖示：從 from 開始輪流亮，亮到 until 收掉 */
export const glowPlateIcon = (
  index: number,
  from: number,
  until: number,
): TrackKey[] => [
  ...swayTrack([[from + getGameWave(index) * GLOW.step, GLOW.low]], {
    middle: (GLOW.low + GLOW.high) / 2,
    reach: (GLOW.high - GLOW.low) / 2,
    halfMs: GLOW.halfMs,
    until,
  }),
  [until + GAME_PLATE.wakeMs, 0, out],
]

/** 換上來的膠囊接著空膠囊的濃淡亮回來 */
export const wakeGamePill = (index: number, wait: GameWait, at: number) =>
  ({
    opacity: [
      [at, GAME_PLATE_PILL * getGamePlateOpacity(index, wait)],
      [at + 120, 1, out],
    ],
  }) satisfies GameItemMotion

/** 等太久：上一類的膠囊淡掉，露出底下的空膠囊，金額往上捲走 */
export const drainGamePill = (at: number) =>
  ({
    pill: {
      opacity: [
        [at, 1],
        [at + DRAIN_MS, 0, out],
      ],
    },
    amount: [
      [at, 0],
      [at + DRAIN_MS, -1, GAME_EASE.settle],
    ],
  }) satisfies GameMotion

/** 圖比較晚到的那一款：框裡先放底板，圖到了淡進來、落定蓋住 */
export const waitGameCover = (at: number) =>
  ({
    plate: { opacity: hideGameTrack(at + GAME_COVER_LAND_MS) },
    cover: {
      opacity: [
        [at, 0],
        [at + LATE_COVER.fadeMs, 1],
      ],
      scale: [
        [at, LATE_COVER.scale],
        [at + GAME_COVER_LAND_MS, 1, GAME_EASE.settle],
      ],
    },
  }) satisfies GameMotion

/** 每一格都算一次 */
export const buildGameCells = (build: (index: number) => GameCellPlan) =>
  range(GAME_CELL_COUNT).map(build)

/** 露得出來的每一款，依序算一個時刻，取最晚的 */
export const getGameLastAt = (
  { games }: GameAsk,
  getAt: (index: number) => number,
) => Math.max(0, ...range(Math.min(games.length, GAME_CELL_COUNT)).map(getAt))

type FinishOptions = Omit<GamePlan, "endAt" | "empty">

/** 補上每一種都一樣的：沒有遊戲時冒出來的那張圖 & 什麼時候算播完 */
export const finishGamePlan = (
  { games }: GameAsk,
  plan: FinishOptions,
): GamePlan => {
  if (games.length) return { ...plan, endAt: plan.doneAt + GAME_TAIL_MS }
  const at = plan.startAt + EMPTY.lag
  const doneAt = at + EMPTY.ms
  return {
    ...plan,
    empty: {
      opacity: [
        [at, 0],
        [at + EMPTY.fadeMs, 1],
      ],
      y: [
        [at, EMPTY.y],
        [doneAt, 0, GAME_EASE.pop],
      ],
      scale: [
        [at, EMPTY.scale],
        [doneAt, 1, GAME_EASE.pop],
      ],
    },
    beat: { ms: at, label: "圖冒出來" },
    doneAt,
    endAt: doneAt + GAME_TAIL_MS,
  }
}
