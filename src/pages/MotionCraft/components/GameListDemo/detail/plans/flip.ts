import { defineTrackEase, type TrackKey } from "../../../../tracks"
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
  riseGameCell,
  risePlate,
  scaleGameBadge,
  shrinkGameCell,
  underPlate,
  wakeGamePill,
} from "./shared"

const { settle, pop } = GAME_EASE

/** 翻面的曲線 */
const TURN_EASE = defineTrackEase(0.45, 0, 0.2, 1)
/** 徽章放在牌背正中間：多大、離左上角多遠（px） */
const BIG = { scale: 1.75, x: 27, y: 40 }
/** 牌背中間亮出比例：晚多久、往右或往下一格晚多久、長大多久（ms） */
const SHOW = { lag: 60, step: 22, ms: 240 }
/** 翻開：進頁面亮出比例後多久、已經翻成牌背等過的只隔多久、往右或往下一格再晚多久、多久，翻開後多久徽章退回左上角、退多久（ms） */
const OPEN = {
  lag: 270,
  soonLag: 110,
  step: 8,
  ms: 360,
  homeLag: 60,
  homeMs: 320,
}
/** 換分類直接翻過去：往右或往下一格晚多久、多久，金額晚多久換、多久（ms） */
const SWAP = { step: 22, ms: 300, amountLag: 110, amountMs: 200 }
/** 等太久，翻回牌背：往右或往下一格晚多久、多久（ms） */
const CLOSE = { step: 14, ms: 260 }

/** 怎麼翻，給開發看的規則 */
export const FLIP_RULE = `- 進頁面：先放牌背（就是底板），徽章在牌背正中間放大到 ${BIG.scale} 倍，先讓人看到比例；${OPEN.lag} 後牌翻開，徽章跟著退回左上角
- 徽章不跟著牌翻，它浮在牌的上面；換分類那一種才黏在封面上一起翻
- 換分類：整張（封面加徽章）往右翻 180 度換成新的那一款，${SWAP.ms}，往右或往下一格晚 ${SWAP.step}；翻到側面時露出底下的凹槽，不透到面板
- 膠囊不翻，金額在 ${SWAP.amountLag} 後往上捲一格
- 正反兩面在轉到 90 度的那一刻互換，不能用淡入淡出
- 等太久：${GAME_PLATE.at} 時上一類翻成牌背；拿到之後先亮出比例，已經等過了，所以只隔 ${OPEN.soonLag} 就翻開
- 封面圖晚到：比例先在牌背中間放大等著，圖到一張翻一張；換分類時先翻成牌背，一樣只隔 ${OPEN.soonLag}
- 換分類翻完之後，前三名的徽章放大到 1.22 倍再回來，${GAME_NUDGE_MS}
${GAME_TOP_RULE}`

/** 翻走：正面轉到背後 */
const turnAway = (at: number, ms: number): TrackKey[] => [
  [at, 0],
  [at + ms, 180, TURN_EASE],
]
/** 翻過來：背後轉到正面 */
const turnOver = (at: number, ms: number): TrackKey[] => [
  [at, -180],
  [at + ms, 0, TURN_EASE],
]
/** 金額往上捲一格：from 是原本停在哪一列 */
const rollAmount = (at: number, from: number): TrackKey[] => [
  [at + SWAP.amountLag, from],
  [at + SWAP.amountLag + SWAP.amountMs, 0, settle],
]

/** 一張牌背打開：徽章先在牌背正中間亮出比例，牌翻開後退回左上角 */
const openCard = (showAt: number, turnAt: number) => {
  const homeAt = turnAt + OPEN.homeLag
  return {
    window: { turn: turnOver(turnAt, OPEN.ms) },
    badge: {
      x: [
        [homeAt, BIG.x],
        [homeAt + OPEN.homeMs, 0, settle],
      ],
      y: [
        [homeAt, BIG.y],
        [homeAt + OPEN.homeMs, 0, settle],
      ],
      scale: [
        [showAt, 0],
        [Math.min(showAt + SHOW.ms, homeAt), BIG.scale, pop],
        [homeAt, BIG.scale],
        [homeAt + OPEN.homeMs, 1, settle],
      ],
    },
    amount: rollAmount(turnAt, 1),
  } satisfies GameMotion
}

/** 翻牌揭曉：牌背中間先亮出比例，再翻開；換分類整張翻過去 */
export const buildFlip = (ask: GameAsk): GamePlan => {
  const { moment, games, lags } = ask
  const wait = getGameWait(ask)
  const { startAt, isSlow } = wait
  const isEnter = moment === "enter"
  const topThree = getGameTopThree(games)
  const getLag = (index: number) => lags[index] ?? 0
  const getSwapAt = (index: number) => startAt + getGameWave(index) * SWAP.step
  /** 換分類直接翻過去；要等圖的先翻成牌背 */
  const isDirect = (index: number) => !isEnter && !isSlow && !getLag(index)
  /** 牌背中間亮出比例的時刻：牌背先翻好才出來 */
  const getShowAt = (index: number) =>
    isEnter || isSlow
      ? startAt + SHOW.lag + getGameWave(index) * SHOW.step
      : getSwapAt(index) + SWAP.ms - SHOW.lag
  /** 翻開的時刻：比例看清楚了，圖也到了 */
  const getTurnAt = (index: number) =>
    Math.max(
      getShowAt(index) +
        (isEnter && !isSlow ? OPEN.lag : OPEN.soonLag) +
        getGameWave(index) * OPEN.step,
      startAt + getLag(index),
    )

  return finishGamePlan(ask, {
    cells: buildGameCells((index): GameCellPlan => {
      const hasGame = index < games.length
      const at = getSwapAt(index)
      const showAt = getShowAt(index)
      const turnAt = getTurnAt(index)
      const pill: TrackKey[] | undefined = isSlow
        ? [[0, GAME_PLATE_PILL]]
        : undefined
      const icon = isSlow
        ? glowPlateIcon(
            index,
            GAME_PLATE.at + CLOSE.ms,
            hasGame ? showAt : startAt,
          )
        : undefined

      if (isEnter) {
        if (!hasGame && !isSlow) return { old: {}, next: {} }
        return {
          old: {},
          bone: {
            card: risePlate({
              index,
              wait,
              hasGame,
              coveredAt: turnAt + OPEN.ms,
            }),
            well: [[0, 1]],
            plate: { turn: turnAway(turnAt, OPEN.ms) },
            icon,
            pill,
          },
          next: {
            card: isSlow
              ? { opacity: showGameTrack(startAt) }
              : riseGameCell(index),
            pill: isSlow ? wakeGamePill(index, wait, startAt) : undefined,
            ...openCard(showAt, turnAt),
          },
        }
      }

      if (isSlow) {
        const closeAt = GAME_PLATE.at + getGameWave(index) * CLOSE.step
        return {
          old: {
            card: {
              opacity: hideGameTrack(startAt),
              scale: pressGameCell(startAt),
            },
            side: { turn: turnAway(closeAt, CLOSE.ms) },
            ...drainGamePill(closeAt),
          },
          bone: {
            card: underPlate({
              index,
              wait,
              hasGame,
              coveredAt: turnAt + OPEN.ms,
              seenAt: closeAt,
              swapAt: startAt,
            }),
            well: [[0, 1]],
            plate: {
              turn: [
                ...turnOver(closeAt, CLOSE.ms),
                ...(hasGame ? turnAway(turnAt, OPEN.ms) : []),
              ],
            },
            icon,
            pill,
          },
          next: {
            card: {
              opacity: showGameTrack(startAt),
              scale: releaseGameCell(startAt),
            },
            pill: wakeGamePill(index, wait, startAt),
            ...openCard(showAt, turnAt),
          },
        }
      }

      if (!hasGame)
        return { old: { card: shrinkGameCell(index, startAt) }, next: {} }

      const isWaiting = !isDirect(index)
      const open = openCard(showAt, turnAt)
      return {
        old: {
          card: { scale: pressGameCell(at) },
          side: { turn: turnAway(at, SWAP.ms) },
          pill: { opacity: hideGameTrack(at) },
        },
        bone: {
          card: underPlate({
            index,
            wait,
            hasGame,
            coveredAt: isWaiting ? turnAt + OPEN.ms : at + SWAP.ms,
            seenAt: at,
            swapAt: at,
          }),
          well: [[0, 1]],
          plate: isWaiting
            ? {
                turn: [...turnOver(at, SWAP.ms), ...turnAway(turnAt, OPEN.ms)],
              }
            : undefined,
        },
        next: {
          card: { opacity: showGameTrack(at), scale: releaseGameCell(at) },
          side: isWaiting ? undefined : { turn: turnOver(at, SWAP.ms) },
          window: isWaiting ? open.window : undefined,
          badge: isWaiting
            ? open.badge
            : scaleGameBadge(
                topThree.has(index) ? nudgeGameBadge(at + SWAP.ms) : [[0, 1]],
              ),
          amount: rollAmount(at, 2),
        },
      }
    }),
    startAt,
    beat: isDirect(0)
      ? { ms: startAt + SWAP.ms, label: "前三名點一下" }
      : { ms: getTurnAt(0), label: "翻開第一張" },
    doneAt: getGameLastAt(ask, (index) =>
      isDirect(index)
        ? getSwapAt(index) + SWAP.ms + (topThree.has(index) ? GAME_NUDGE_MS : 0)
        : getTurnAt(index) + OPEN.homeLag + OPEN.homeMs,
    ),
  })
}
