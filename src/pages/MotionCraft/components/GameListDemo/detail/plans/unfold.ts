import { TRACK_EASE, type TrackKey } from "../../../../tracks"
import type { GameAsk } from "../../constants"
import { hideGameTrack, showGameTrack } from "../../plans/common"
import type { GameCellPlan, GameMotion, GamePlan } from "../../plans/types"
import {
  buildGameCells,
  drainGamePill,
  finishGamePlan,
  GAME_EASE,
  GAME_NUDGE_MS,
  GAME_PLATE,
  GAME_PLATE_PILL,
  GAME_TOP_RULE,
  getGameLastAt,
  getGameTopThree,
  getGameWait,
  getGameWave,
  glowPlateIcon,
  nudgeGameBadge,
  pressGameCell,
  releaseGameCell,
  risePlate,
  scaleGameBadge,
  shrinkGameCell,
  underPlate,
  wakeGamePill,
} from "./shared"

const { inOut } = TRACK_EASE
const { settle, leave, pop } = GAME_EASE

/** 釘徽章：多久（ms）、前三名先釘到多大 */
const PIN = { ms: 200, topScale: 1.45 }
/** 進頁面：往右或往下一格晚多久，封面比徽章晚多久、展開多久（ms） */
const ENTER = { step: 34, lag: 100, ms: 380 }
/** 換分類：往右或往下一格晚多久，數字捲多久，封面比數字晚多久、展開多久（ms） */
const SWAP = { step: 22, rollMs: 200, lag: 60, ms: 230 }
/** 等太久，封面收回徽章裡：往右或往下一格晚多久、多久，徽章再晚多久收、收多久（ms） */
const FOLD = { step: 14, ms: 240, badgeLag: 150, badgeMs: 130 }
/** 進頁面的金額膠囊：封面開始展開後多久、從封面底下多深滑出來（px）、多久（ms） */
const PILL = { lag: 110, y: -10, ms: 240, fadeMs: 80 }
/** 封面邊長（px） */
const COVER_SIZE = 104

/** 怎麼釘、怎麼展開，給開發看的規則 */
export const UNFOLD_RULE = `- 想成封面是從徽章裡攤出來的：比例永遠先到，封面後到
- 進頁面：徽章先釘上去（${PIN.ms}），往右或往下一格晚 ${ENTER.step}；${ENTER.lag} 後封面從左上角往右下展開（${ENTER.ms}），膠囊從封面底下滑出來
- 前三名的徽章先釘到 ${PIN.topScale} 倍，等封面展開完才縮回原本大小
- 封面怎麼展開：外框從左上角往右下移進來，裡面的圖反方向移一樣多，所以圖看起來不動，露出來的範圍越來越大；不要用縮放，圖會變形
- 換分類：比例和金額先往上捲一格換好（${SWAP.rollMs}），${SWAP.lag} 後新封面從徽章那個角蓋過舊的（${SWAP.ms}），蓋滿才拿掉舊的；往右或往下一格晚 ${SWAP.step}；前三名的徽章在數字換的時候放大到 1.22 倍再回來
- 等太久：${GAME_PLATE.at} 時舊封面收回徽章那個角（${FOLD.ms}），露出底板，徽章最後收掉；拿到後照進頁面的方式，先釘徽章再展開
- 封面圖晚到：那一格的比例和金額先換好，舊封面收掉露出底板，圖到了再展開
${GAME_TOP_RULE}`

/** 釘上徽章；前三名先釘大一點，封面展開完才縮回來 */
const pinBadge = (at: number, coveredAt: number, isTop: boolean) =>
  scaleGameBadge([
    [at, 0],
    [at + PIN.ms, isTop ? PIN.topScale : 1, pop],
    ...(isTop
      ? ([
          [Math.max(coveredAt - PIN.ms, at + PIN.ms), PIN.topScale],
          [Math.max(coveredAt, at + 2 * PIN.ms), 1, inOut],
        ] satisfies TrackKey[])
      : []),
  ])

/** 封面從徽章那個角一點一點露出來：外框往左上移開多少，裡面的圖就往回移多少，圖本身看起來不動；1 是整張都看得到 */
const wipeCover = (keys: TrackKey[]) => {
  const shift = (way: number) =>
    keys.map(([ms, shown, ease]): TrackKey => [
      ms,
      way * COVER_SIZE * (1 - shown),
      ease,
    ])
  return {
    window: { x: shift(-1), y: shift(-1) },
    cover: { x: shift(1), y: shift(1) },
  } satisfies GameMotion
}

/** 封面收回徽章那個角 */
const foldCover = (at: number) =>
  wipeCover([
    [at, 1],
    [at + FOLD.ms, 0, inOut],
  ])

/** 徽章展開：比例先釘上去，封面再從徽章那個角展開 */
export const buildUnfold = (ask: GameAsk): GamePlan => {
  const { moment, games, lags } = ask
  const wait = getGameWait(ask)
  const { startAt, isSlow } = wait
  const isEnter = moment === "enter"
  /** 徽章是重新釘上去的，不是原本就在 */
  const isPinned = isEnter || isSlow
  const pace = isEnter ? ENTER : SWAP
  const topThree = getGameTopThree(games)
  const getLag = (index: number) => lags[index] ?? 0
  const getAt = (index: number) => startAt + getGameWave(index) * pace.step
  /** 封面開始展開的時刻：徽章先到，圖也到了；舊封面還在的話要先收好 */
  const getCoverAt = (index: number) => {
    const isFolding = !isPinned && getLag(index) > 0
    return Math.max(
      getAt(index) + (isFolding ? FOLD.ms : pace.lag),
      startAt + getLag(index),
    )
  }
  const getCoveredAt = (index: number) => getCoverAt(index) + pace.ms

  return finishGamePlan(ask, {
    cells: buildGameCells((index): GameCellPlan => {
      const hasGame = index < games.length
      const isTop = topThree.has(index)
      const at = getAt(index)
      const coverAt = getCoverAt(index)
      const coveredAt = getCoveredAt(index)
      const isWaiting = isSlow || getLag(index) > 0
      const cover = wipeCover([
        [coverAt, 0],
        [coveredAt, 1, settle],
      ])
      const pill: TrackKey[] | undefined = isSlow
        ? [[0, GAME_PLATE_PILL]]
        : undefined
      const iconUntil = hasGame ? coverAt : startAt
      const pillAt = (getLag(index) ? at : coverAt) + PILL.lag

      if (isEnter)
        return {
          old: {},
          bone:
            isSlow || (hasGame && isWaiting)
              ? {
                  card: risePlate({ index, wait, hasGame, coveredAt }),
                  plate: {},
                  icon: glowPlateIcon(index, GAME_PLATE.at + 260, iconUntil),
                  pill,
                }
              : undefined,
          next: {
            card: { opacity: showGameTrack(at) },
            ...cover,
            badge: pinBadge(at, coveredAt, isTop),
            pill: isSlow
              ? wakeGamePill(index, wait, at)
              : {
                  opacity: [
                    [pillAt, 0],
                    [pillAt + PILL.fadeMs, 1],
                  ],
                  y: [
                    [pillAt, PILL.y],
                    [pillAt + PILL.ms, 0, settle],
                  ],
                },
            amount: isSlow
              ? [
                  [at, 1],
                  [at + SWAP.rollMs, 0, settle],
                ]
              : undefined,
          },
        }

      if (!hasGame && !isSlow)
        return { old: { card: shrinkGameCell(index, startAt) }, next: {} }

      const foldAt = GAME_PLATE.at + getGameWave(index) * FOLD.step
      const next: GameCellPlan["next"] = {
        card: { opacity: showGameTrack(at), scale: releaseGameCell(at) },
        ...cover,
        badge: isPinned
          ? pinBadge(at, coveredAt, isTop)
          : scaleGameBadge(isTop ? nudgeGameBadge(at) : [[0, 1]]),
        rate: isPinned
          ? undefined
          : [
              [at, 1],
              [at + SWAP.rollMs, 0, settle],
            ],
        pill: isSlow ? wakeGamePill(index, wait, at) : undefined,
        amount: [
          [at, isSlow ? 1 : 2],
          [at + SWAP.rollMs, 0, settle],
        ],
      }
      const bone = {
        card: underPlate({
          index,
          wait,
          hasGame,
          coveredAt,
          seenAt: isSlow ? GAME_PLATE.at : at,
          swapAt: at,
        }),
        plate: {},
        icon: isWaiting
          ? glowPlateIcon(
              index,
              (isSlow ? GAME_PLATE.at : at) + FOLD.ms,
              iconUntil,
            )
          : undefined,
        pill,
      } satisfies GameCellPlan["bone"]

      if (isSlow)
        return {
          old: {
            card: { opacity: hideGameTrack(startAt), scale: pressGameCell(at) },
            ...foldCover(foldAt),
            badge: scaleGameBadge([
              [foldAt + FOLD.badgeLag, 1],
              [foldAt + FOLD.badgeLag + FOLD.badgeMs, 0, leave],
            ]),
            ...drainGamePill(foldAt),
          },
          bone,
          next,
        }

      return {
        old: {
          card: { scale: pressGameCell(at) },
          ...(isWaiting
            ? foldCover(at)
            : { window: { opacity: hideGameTrack(coveredAt) } }),
          badge: { opacity: hideGameTrack(at) },
          pill: { opacity: hideGameTrack(at) },
        },
        bone,
        next,
      }
    }),
    startAt,
    beat: { ms: getCoverAt(0), label: "封面開始展開" },
    doneAt: getGameLastAt(ask, (index) =>
      Math.max(getCoveredAt(index), getAt(index) + 2 * PIN.ms),
    ),
  })
}
