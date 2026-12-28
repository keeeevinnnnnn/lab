import {
  cutTrack,
  defineTrackEase,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import type { GameAsk } from "../../constants"
import { hideGameTrack, showGameTrack } from "../../plans/common"
import type { GameCellPlan, GameItemMotion, GamePlan } from "../../plans/types"
import {
  buildGameCells,
  endGamePlate,
  finishGamePlan,
  GAME_COVER_LAND_MS,
  GAME_EASE,
  GAME_PLATE,
  GAME_PLATE_PILL,
  GAME_PRESS,
  GAME_TOP_RULE,
  getGameLastAt,
  getGamePlateOpacity,
  getGameTopThree,
  getGameWait,
  getGameWave,
  glowPlateIcon,
  risePlate,
  scaleGameBadge,
  shrinkGameCell,
  waitGameCover,
  wakeGamePill,
} from "./shared"

const { out } = TRACK_EASE

/** 落下來的曲線 */
const LAND_EASE = defineTrackEase(0.3, 0.7, 0.2, 1)
/** 蓋章的曲線：越來越快 */
const STAMP_EASE = defineTrackEase(0.5, 0, 1, 0.6)
/** 進頁面落下來：往右或往下一格晚多久、離桌面多高（px）、從多大、多久、淡入多久（ms） */
const ENTER = { step: 48, y: -16, scale: 1.16, ms: 280, fadeMs: 50 }
/** 換分類落在舊的上面：往右或往下一格晚多久、多高（px）、從多大、多久（ms） */
const SWAP = { step: 26, y: -9, scale: 1.09, ms: 210 }
/** 等太久先輕輕落下的底板：往右或往下一格晚多久、多高（px）、從多大、多久，蓋住後多久淡到平常的濃度（ms） */
const PLATE = { step: 22, y: -3, scale: 1.03, ms: 120, fadeMs: 160 }
/** 蓋住之後多久把底下的收掉（ms） */
const COVERED_MS = 20
/** 前三名蓋徽章：進頁面與換分類各晚多久、從多大蓋下來、多久（ms） */
const STAMP = { lag: 230, swapLag: 130, scale: 1.7, ms: 110 }
/** 前三名蓋下去時整張被壓一下：多小、多久壓到、多久彈回來（ms） */
const DENT = { scale: 0.96, ms: 70, backMs: 150 }
/** 底板還在、圖還沒到的那一格：徽章多久淡進來、金額多久捲上來（ms） */
const FILL = { badgeMs: 120, amountMs: 200 }

/** 怎麼落、怎麼蓋章，給開發看的規則 */
export const LAND_RULE = `- 進頁面：每一張從上方 ${-ENTER.y}px、${ENTER.scale} 倍落下來，${ENTER.ms}，往右或往下一格晚 ${ENTER.step}；開頭用 ${ENTER.fadeMs} 淡入，之後都是不透明的
- 換分類：新的一張不透明地落在舊的上面，從上方 ${-SWAP.y}px、${SWAP.scale} 倍，${SWAP.ms}，往右或往下一格晚 ${SWAP.step}；蓋滿之後才拿掉舊的，中間不會看到底
- 徽章黏在自己那一張上一起到，只有前三名的用蓋的：進頁面晚 ${STAMP.lag}、換分類晚 ${STAMP.swapLag}；不淡入，從 ${STAMP.scale} 倍越來越快地蓋到底（${STAMP.ms}），蓋到底的那一刻整張被壓到 ${DENT.scale} 倍再彈回來
- 誰疊在誰上面：新的一定在舊的上面；同一批裡左上的在最上面，往右、往下的依序墊在底下
- 等太久：${GAME_PLATE.at} 時先輕輕落下空的底板蓋住舊的，從上方 ${-PLATE.y}px、${PLATE.scale} 倍，${PLATE.ms}；拿到之後新的再落在底板上，底板不用先亮回來
- 等太久、圖又晚到的那一格：底板留在原地不動，比例和金額先出來，圖到了再補上；不要再落一張空的
${GAME_TOP_RULE}`

/** 從上面落到底 */
const drop = (
  at: number,
  { y, scale, ms }: { y: number; scale: number; ms: number },
) => ({
  y: [
    [at, y],
    [at + ms, 0, LAND_EASE],
  ] satisfies TrackKey[],
  scale: [
    [at, scale],
    [at + ms, 1, LAND_EASE],
  ] satisfies TrackKey[],
})

/** 徽章從大往下蓋 */
const stamp = (at: number) =>
  ({
    ...scaleGameBadge([
      [at, STAMP.scale],
      [at + STAMP.ms, 1, STAMP_EASE],
    ]),
    opacity: showGameTrack(at),
  }) satisfies GameItemMotion

/** 整張被壓一下再彈回來 */
const dent = (at: number): TrackKey[] => [
  [at, 1],
  [at + DENT.ms, DENT.scale, out],
  [at + DENT.ms + DENT.backMs, 1, GAME_EASE.settle],
]

/** 疊上蓋章：新的一張一張落在舊的上面，前三名的徽章再用蓋的 */
export const buildLand = (ask: GameAsk): GamePlan => {
  const { moment, games, lags } = ask
  const wait = getGameWait(ask)
  const { startAt, isSlow } = wait
  const isEnter = moment === "enter"
  const fall = isEnter ? ENTER : SWAP
  const topThree = getGameTopThree(games)

  const getLandAt = (index: number) => startAt + getGameWave(index) * fall.step
  /** 前三名蓋徽章的時刻 */
  const getStampAt = (index: number) =>
    getLandAt(index) + (isEnter ? STAMP.lag : STAMP.swapLag)
  /** 圖比落下來還晚到的時刻，沒有晚就是 0；底板已經在的不用等它落完 */
  const getCoverAt = (index: number) => {
    const at = startAt + (lags[index] ?? 0)
    if (at <= getLandAt(index)) return 0
    return isSlow ? at : Math.max(at, getLandAt(index) + fall.ms)
  }

  return finishGamePlan(ask, {
    cells: buildGameCells((index): GameCellPlan => {
      const hasGame = index < games.length
      const at = getLandAt(index)
      const isTop = topThree.has(index)
      const coverAt = getCoverAt(index)
      /** 底板已經在，圖還沒到 → 底板留著，只補上比例和金額 */
      const isFilling = isSlow && !!coverAt
      const coveredAt = isFilling ? coverAt + GAME_COVER_LAND_MS : at + fall.ms
      const { y, scale } = drop(at, fall)
      const falling: GameCellPlan["next"] = {
        card: {
          opacity: isEnter
            ? [
                [at, 0],
                [at + ENTER.fadeMs, 1],
              ]
            : showGameTrack(at),
          y,
          scale: isTop
            ? [...scale, ...dent(getStampAt(index) + STAMP.ms)]
            : scale,
        },
        badge: isTop ? stamp(getStampAt(index)) : undefined,
        ...(coverAt ? waitGameCover(coverAt) : {}),
      }
      const filling: GameCellPlan["next"] = {
        card: { opacity: showGameTrack(at) },
        badge: isTop
          ? stamp(getStampAt(index))
          : {
              opacity: [
                [at, 0],
                [at + FILL.badgeMs, 1],
              ],
            },
        pill: wakeGamePill(index, wait, at),
        amount: [
          [at, 1],
          [at + FILL.amountMs, 0, GAME_EASE.settle],
        ],
        cover: waitGameCover(coverAt).cover,
      }
      const next = isFilling ? filling : falling
      const iconUntil = isFilling ? coverAt : startAt

      if (isEnter)
        return {
          old: {},
          bone: isSlow
            ? {
                card: risePlate({
                  index,
                  wait,
                  hasGame,
                  coveredAt,
                  isBuried: !isFilling,
                }),
                plate: {},
                icon: glowPlateIcon(index, GAME_PLATE.at + 260, iconUntil),
                pill: [[0, GAME_PLATE_PILL]],
              }
            : undefined,
          next,
        }

      const pressed: TrackKey[] = [
        [0, 1],
        [GAME_PRESS.ms, GAME_PRESS.scale, out],
      ]
      if (!isSlow)
        return {
          old: {
            card: hasGame
              ? {
                  opacity: hideGameTrack(coveredAt + COVERED_MS),
                  scale: pressed,
                }
              : shrinkGameCell(index, startAt),
          },
          next,
        }

      const low = getGamePlateOpacity(index, wait)
      // 第四排不放底板 → 舊的直接縮掉
      if (!low)
        return { old: { card: shrinkGameCell(index, GAME_PLATE.at) }, next }

      const plateAt = GAME_PLATE.at + getGameWave(index) * PLATE.step
      const plateCoveredAt = plateAt + PLATE.ms + COVERED_MS
      /** 蓋住的時候是實的，之後才淡到平常的濃度；還沒淡完就拿到了，從當下接 */
      const fade = (value: number) =>
        cutTrack(
          [
            [plateAt, 1],
            [plateCoveredAt, 1],
            [plateCoveredAt + PLATE.fadeMs, value, out],
          ],
          startAt,
        )
      const faded = fade(low)
      const end = endGamePlate({
        index,
        wait,
        hasGame,
        coveredAt,
        low: faded[faded.length - 1][1],
        isBuried: !isFilling,
      })
      const plateDrop = drop(plateAt, PLATE)
      return {
        old: {
          card: { opacity: hideGameTrack(plateCoveredAt), scale: pressed },
        },
        bone: {
          card: {
            opacity: [
              ...showGameTrack(plateAt),
              ...faded.slice(1),
              ...end.opacity,
            ],
            y: plateDrop.y,
            scale: [...plateDrop.scale, ...end.scale],
          },
          plate: {},
          icon: glowPlateIcon(index, plateCoveredAt, iconUntil),
          pill: fade(GAME_PLATE_PILL),
        },
        next,
      }
    }),
    isBoneOver: !isEnter && isSlow,
    startAt,
    beat: { ms: getStampAt(0) + STAMP.ms, label: "第一名蓋到底" },
    doneAt: getGameLastAt(ask, (index) => {
      const coverAt = getCoverAt(index)
      return Math.max(
        getLandAt(index) + fall.ms,
        topThree.has(index)
          ? getStampAt(index) + STAMP.ms + DENT.ms + DENT.backMs
          : 0,
        coverAt && coverAt + GAME_COVER_LAND_MS,
      )
    }),
  })
}
