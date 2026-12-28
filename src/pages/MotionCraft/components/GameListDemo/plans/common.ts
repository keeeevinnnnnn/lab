import { TRACK_EASE, type TrackKey } from "../../../tracks"
import { GAME_COLS } from "../constants"

/** 面板浮上來到看得見的時刻，第一批遊戲要等到這時（ms） */
export const GAME_PANEL_SEEN_MS = 300
/** 全部落定後再留多久（ms） */
export const GAME_TAIL_MS = 200

/** 第幾格 → 第幾排、第幾欄，都從 0 算起 */
export const getGameSpot = (index: number) => ({
  row: Math.floor(index / GAME_COLS),
  col: index % GAME_COLS,
})

/** 到那一刻瞬間不見 */
export const hideGameTrack = (at: number): TrackKey[] => [
  [0, 1],
  [at, 0, TRACK_EASE.step],
]

/** 到那一刻瞬間出現 */
export const showGameTrack = (at: number): TrackKey[] => [
  [0, 0],
  [at, 1, TRACK_EASE.step],
]
