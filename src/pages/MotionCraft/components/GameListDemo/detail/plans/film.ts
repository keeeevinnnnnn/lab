import type { GameAsk } from "../../constants"
import { hideGameTrack, showGameTrack } from "../../plans/common"
import type { GameCellPlan, GamePlan } from "../../plans/types"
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

const { settle, leave, pop } = GAME_EASE

/** 封面捲一格多遠（px）：封面高 104，上一張與下一張之間露出 6 的底板 */
const REEL = 110
/** 進頁面：底板出現後多久開始捲、封面與徽章往右或往下一格各晚多久、各要多久，最後一格開始捲多久後點一下前三名（ms） */
const ENTER = {
  lag: 100,
  cover: 45,
  badge: 35,
  coverMs: 420,
  badgeMs: 260,
  nudgeLag: 280,
}
/** 換分類：往右或往下一格晚多久、捲多久、開始捲多久後點一下前三名（ms） */
const SWAP = { step: 24, ms: 300, nudgeLag: 200 }
/** 等太久，徽章收掉要多久（ms） */
const BADGE_OUT_MS = 130
/** 等完之後徽章長回來：晚多久、多久（ms） */
const REGROW = { lag: 120, ms: 240 }

/** 怎麼捲、前三名怎麼點，給開發看的規則 */
export const FILM_RULE = `- 格子、徽章底圖、膠囊都不動；會動的只有封面、比例和金額，都在自己的框裡往上捲一格，超出框的部分裁掉
- 進頁面：底板先一排排出現，${ENTER.lag} 後封面從框的下緣捲進來，往右或往下一格晚 ${ENTER.cover}；徽章從左上角長出來，晚 ${ENTER.badge}
- 換分類：舊封面往上捲出去、新封面從下面接上，中間隔 ${REEL - 104}；比例和金額同一刻捲，不會舊封面配新比例；往右或往下一格晚 ${SWAP.step}
- 換過去的遊戲比較多（對照頁沒有這個情況）：多的那幾格照進頁面的方式進來
- 等太久：${GAME_PLATE.at} 時舊封面先往上捲出去，露出底板，徽章收掉；拿到後新封面從下面捲進來，徽章晚 ${REGROW.lag} 長回來
- 前三名的徽章在快停下來的時候放大到 1.22 倍再回來，${GAME_NUDGE_MS}：換分類是那一格開始捲 ${SWAP.nudgeLag} 後，等太久的是 ${REGROW.lag + REGROW.ms} 後；進頁面是最後一格開始捲 ${ENTER.nudgeLag} 後，三個一起
${GAME_TOP_RULE}`

/** 捲動換片：格子不動，封面、比例、金額在自己的框裡往上捲一格 */
export const buildFilm = (ask: GameAsk): GamePlan => {
  const { moment, games, lags } = ask
  const wait = getGameWait(ask)
  const { startAt, isSlow } = wait
  const topThree = getGameTopThree(games)
  const getLag = (index: number) => lags[index] ?? 0

  if (moment === "enter") {
    const at = isSlow ? startAt : startAt + ENTER.lag
    const getCoverAt = (index: number) =>
      Math.max(at + getGameWave(index) * ENTER.cover, startAt + getLag(index))
    /** 點一下前三名的時刻：圖都一起到的話，最後一張快停下來的時候 */
    const nudgeAt =
      getGameLastAt(ask, (index) => at + getGameWave(index) * ENTER.cover) +
      ENTER.nudgeLag
    return finishGamePlan(ask, {
      cells: buildGameCells((index): GameCellPlan => {
        const hasGame = index < games.length
        const coverAt = getCoverAt(index)
        const coveredAt = coverAt + ENTER.coverMs
        const badgeAt = at + getGameWave(index) * ENTER.badge
        const isWaiting = isSlow || getLag(index) > 0
        return {
          old: {},
          bone:
            hasGame || isSlow
              ? {
                  card: risePlate({ index, wait, hasGame, coveredAt }),
                  plate: {},
                  icon: isWaiting
                    ? glowPlateIcon(
                        index,
                        GAME_PLATE.at + 260,
                        hasGame ? coverAt : startAt,
                      )
                    : undefined,
                  pill: isSlow ? [[0, GAME_PLATE_PILL]] : undefined,
                }
              : undefined,
          next: {
            card: isSlow
              ? { opacity: showGameTrack(startAt) }
              : riseGameCell(index),
            cover: {
              y: [
                [coverAt, REEL],
                [coveredAt, 0, settle],
              ],
            },
            badge: scaleGameBadge([
              [badgeAt, 0],
              [badgeAt + ENTER.badgeMs, 1, pop],
              ...(topThree.has(index) ? nudgeGameBadge(nudgeAt) : []),
            ]),
            pill: isSlow ? wakeGamePill(index, wait, startAt) : undefined,
            amount: [
              [badgeAt, 1],
              [badgeAt + ENTER.badgeMs, 0, settle],
            ],
          },
        }
      }),
      startAt,
      beat: { ms: nudgeAt, label: "前三名點一下" },
      doneAt: Math.max(
        nudgeAt + GAME_NUDGE_MS,
        getGameLastAt(ask, getCoverAt) + ENTER.coverMs,
      ),
    })
  }

  /** 換上來之後多久點一下前三名 */
  const nudgeLag = isSlow ? REGROW.lag + REGROW.ms : SWAP.nudgeLag
  const getSwapAt = (index: number) => startAt + getGameWave(index) * SWAP.step
  const getCoverAt = (index: number) =>
    Math.max(getSwapAt(index), startAt + getLag(index))

  return finishGamePlan(ask, {
    cells: buildGameCells((index): GameCellPlan => {
      const hasGame = index < games.length
      const at = getSwapAt(index)
      const coverAt = getCoverAt(index)
      const coveredAt = coverAt + SWAP.ms
      const waitAt = GAME_PLATE.at + getGameWave(index) * SWAP.step
      const nudge = topThree.has(index) ? nudgeGameBadge(at + nudgeLag) : []
      const isWaiting = isSlow || getLag(index) > 0
      const plate = {
        card: underPlate({
          index,
          wait,
          hasGame,
          coveredAt,
          seenAt: isSlow ? GAME_PLATE.at : startAt,
          swapAt: at,
        }),
        plate: {},
        icon: isWaiting
          ? glowPlateIcon(
              index,
              (isSlow ? GAME_PLATE.at : at) + SWAP.ms,
              hasGame ? coverAt : startAt,
            )
          : undefined,
        pill: isSlow ? [[0, GAME_PLATE_PILL]] : undefined,
      } satisfies GameCellPlan["bone"]

      if (isSlow)
        return {
          old: {
            card: { opacity: hideGameTrack(startAt), scale: pressGameCell(at) },
            cover: {
              y: [
                [waitAt, 0],
                [waitAt + SWAP.ms, -REEL, settle],
              ],
            },
            badge: scaleGameBadge([
              [waitAt, 1],
              [waitAt + BADGE_OUT_MS, 0, leave],
            ]),
            ...drainGamePill(waitAt),
          },
          bone: plate,
          next: {
            card: { opacity: showGameTrack(at), scale: releaseGameCell(at) },
            cover: {
              y: [
                [coverAt, REEL],
                [coveredAt, 0, settle],
              ],
            },
            badge: scaleGameBadge([
              [at + REGROW.lag, 0],
              [at + REGROW.lag + REGROW.ms, 1, pop],
              ...nudge,
            ]),
            pill: wakeGamePill(index, wait, at),
            amount: [
              [at, 1],
              [at + SWAP.ms, 0, settle],
            ],
          },
        }

      if (!hasGame)
        return { old: { card: shrinkGameCell(index, startAt) }, next: {} }

      return {
        old: {
          card: { scale: pressGameCell(at) },
          cover: {
            y: [
              [at, 0],
              [at + SWAP.ms, -REEL, settle],
            ],
          },
          badge: { opacity: hideGameTrack(at) },
          pill: { opacity: hideGameTrack(at) },
        },
        bone: plate,
        next: {
          card: { opacity: showGameTrack(at), scale: releaseGameCell(at) },
          cover: {
            y: [
              [coverAt, REEL],
              [coveredAt, 0, settle],
            ],
          },
          badge: nudge.length ? scaleGameBadge(nudge) : undefined,
          rate: [
            [at, 1],
            [at + SWAP.ms, 0, settle],
          ],
          amount: [
            [at, 2],
            [at + SWAP.ms, 0, settle],
          ],
        },
      }
    }),
    startAt,
    beat: { ms: startAt + nudgeLag, label: "前三名點一下" },
    doneAt: getGameLastAt(ask, (index) =>
      Math.max(
        getCoverAt(index) + SWAP.ms,
        topThree.has(index) ? getSwapAt(index) + nudgeLag + GAME_NUDGE_MS : 0,
      ),
    ),
  })
}
