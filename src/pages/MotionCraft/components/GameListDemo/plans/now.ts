import { defineTrackSpring, TRACK_EASE, type TrackKey } from "../../../tracks"
import { GAME_CELL_COUNT, type GameAsk } from "../constants"
import {
  GAME_PANEL_SEEN_MS,
  GAME_TAIL_MS,
  getGameSpot,
  hideGameTrack,
  showGameTrack,
} from "./common"
import type { GamePlan } from "./types"
import { range } from "lodash"

/** 對角波浪：每往右或往下一格晚多久（ms） */
const WAVE_STEP_MS = 60
/** 一款遊戲淡入要多久（ms） */
const CARD_MS = 400
/** 一款遊戲從下面多遠浮上來（px） */
const CARD_RISE = 12
/** 徽章比那一款晚多久蓋上去（ms） */
const BADGE_LAG_MS = 250
/** 徽章彈簧停下來要多久（ms） */
const BADGE_MS = 500
/** 徽章蓋上去的彈簧 */
const BADGE_SPRING = defineTrackSpring(520, 24, BADGE_MS)
/** 沒有遊戲：等多久才掉下來（ms） */
const EMPTY_LAG_MS = 450
/** 沒有遊戲：掉下來要多久（ms） */
const EMPTY_DROP_MS = 350

/** 第幾格 → 對角線上第幾波 */
const getWave = (index: number) => {
  const { row, col } = getGameSpot(index)
  return row + col
}

/** 現在這版：等到遊戲回來 → 對角一張張浮上來 → 每張落定後蓋上徽章；封面圖晚到就直接冒出來 */
export const buildNowPlan = ({
  moment,
  replyMs,
  games,
  lags,
}: GameAsk): GamePlan => {
  const startAt =
    moment === "enter" ? Math.max(GAME_PANEL_SEEN_MS, replyMs) : replyMs
  const emptyAt = startAt + EMPTY_LAG_MS
  const landAt = emptyAt + EMPTY_DROP_MS
  const shown = range(Math.min(games.length, GAME_CELL_COUNT))
  const lastWave = Math.max(...shown.map(getWave), 0)
  const doneAt = games.length
    ? Math.max(
        startAt + lastWave * WAVE_STEP_MS + BADGE_LAG_MS + BADGE_MS,
        ...shown.map((index) => replyMs + (lags[index] ?? 0)),
      )
    : landAt + EMPTY_DROP_MS

  return {
    cells: range(GAME_CELL_COUNT).map((index) => {
      const cardAt = startAt + getWave(index) * WAVE_STEP_MS
      const badgeAt = cardAt + BADGE_LAG_MS
      const lag = lags[index] ?? 0
      const show = (at: number, ms: number, ease = TRACK_EASE.out) =>
        [
          [at, 0],
          [at + ms, 1, ease],
        ] satisfies TrackKey[]
      return {
        old: { card: { opacity: hideGameTrack(startAt) } },
        next: {
          card: {
            opacity: show(cardAt, CARD_MS),
            y: [
              [cardAt, CARD_RISE],
              [cardAt + CARD_MS, 0, TRACK_EASE.out],
            ],
          },
          cover: lag ? { opacity: showGameTrack(replyMs + lag) } : undefined,
          badge: {
            opacity: show(badgeAt, BADGE_MS, BADGE_SPRING),
            scale: [
              [badgeAt, 1.6],
              [badgeAt + BADGE_MS, 1, BADGE_SPRING],
            ],
          },
        },
      }
    }),
    empty: games.length
      ? undefined
      : {
          opacity: [
            [emptyAt, 0],
            [emptyAt + 150, 1, TRACK_EASE.out],
          ],
          y: [
            [emptyAt, -40],
            [landAt, 0, TRACK_EASE.quadIn],
          ],
          squash: [
            [landAt, 1],
            [landAt + 84, 0.95, TRACK_EASE.out],
            [landAt + EMPTY_DROP_MS, 1, TRACK_EASE.inOut],
          ],
        },
    startAt,
    beat: games.length
      ? { ms: startAt + BADGE_LAG_MS, label: "開始蓋徽章" }
      : { ms: landAt, label: "圖落地" },
    doneAt,
    endAt: doneAt + GAME_TAIL_MS,
  }
}
