import {
  createTrackPlayer,
  defineTrackEase,
  defineTrackSpring,
  TRACK_EASE,
  type TrackKey,
} from "../../tracks"
import { GAME_TABS, type GameTab } from "./constants"
import type {
  GameBoneMotion,
  GameItemMotion,
  GameMotion,
  GamePlan,
} from "./plans/types"

/** 面板浮上來要多久（ms） */
const PANEL_MS = 800
/** 面板從下面多遠浮上來（px） */
const PANEL_RISE = 48
/** 面板浮上來的曲線 */
const PANEL_EASE = defineTrackEase(0.22, 1, 0.36, 1)
/** 選中底滑過去要多久（ms） */
const MARKER_MS = 400
/** 選中底滑過去的彈簧 */
const MARKER_SPRING = defineTrackSpring(420, 34, MARKER_MS)
/** 頁籤換顏色要多久（ms） */
const TAB_MS = 200
/** 隔壁頁籤多遠（px） */
const TAB_STEP = 64
/** 翻面時眼睛離多遠（px），越近越斜 */
const TURN_DEPTH = 420

/** 頁籤怎麼換，給開發看的規則；每一種做法都一樣 */
export const GAME_TAB_RULE = `- 點下去當下就開始，不等遊戲回來
- 選中底從原本那一顆滑到新的那一顆，${MARKER_MS}（${MARKER_SPRING.text}）
- 兩顆的字和圖示用 ${TAB_MS} 換顏色（${TRACK_EASE.out.text}）`

/** 畫面現在一格是幾 px：桌機一格 1px，手機照寬度換算 */
const getUnit = (stage: HTMLElement) =>
  (stage.querySelector<HTMLElement>(".gamePhone-view")?.offsetWidth ?? 390) /
  390

/** 某個分類排第幾 */
const getTabIndex = (tab: GameTab) =>
  GAME_TABS.findIndex((item) => item.value === tab)

type BuildGameSceneOptions = {
  /** 手機畫面 */
  stage: HTMLElement
  /** 登記動畫 */
  track: (animation: Animation) => void
  /** 時間表 */
  plan: GamePlan
  /** 換上哪一類 */
  to: GameTab
  /** 畫面上原本是哪一類的遊戲，第一次進頁面就沒有 */
  from?: GameTab
  /** 選中底從哪一個頁籤滑過來，沒給就是原本那一類 */
  tabFrom?: GameTab
  /** 面板一開始就在，第一次進頁面也不浮上來 */
  isPanelStill?: boolean
}

/** 換上一批遊戲：面板浮上來，或選中底滑過去 → 上一批離開 → 這一批進場 */
export const buildGameScene = ({
  stage,
  track,
  plan,
  to,
  from,
  tabFrom = from,
  isPanelStill,
}: BuildGameSceneOptions) => {
  const unit = getUnit(stage)
  const { cells, isBoneOver, empty, endAt } = plan
  const play = createTrackPlayer({ stage, endAt, track })
  /** 一個東西：透明度 & 位移 & 大小 & 翻面，整個都沒寫就不建立 */
  const playItem = (selector: string, motion?: GameItemMotion) => {
    if (!motion) return
    const {
      opacity = [[0, 1]],
      x = [[0, 0]],
      y = [[0, 0]],
      scale = [[0, 1]],
      turn = [[0, 0]],
    } = motion
    /** 翻面，不會翻的就不寫 */
    const getTurn = (deg: number) =>
      motion.turn
        ? `perspective(${TURN_DEPTH * unit}px) rotateY(${deg}deg) `
        : ""
    play(selector, { opacity, x, y, scale, turn }, (value) => ({
      opacity: Math.abs(value.turn) > 90 ? 0 : value.opacity,
      transform: `translate(${value.x * unit}px, ${value.y * unit}px) ${getTurn(value.turn)}scale(${value.scale})`,
    }))
  }
  /** 只改透明度的東西，沒寫就不建立 */
  const playOpacity = (selector: string, opacity?: TrackKey[]) =>
    opacity && play(selector, { opacity }, (value) => value)
  /** 一疊字停在哪一列：最下面那一列是 0，往上一列加 1 */
  const playStrip = (selector: string, row: TrackKey[] = [[0, 0]]) => {
    const rows = stage.querySelector(selector)?.childElementCount ?? 0
    if (!rows) return
    play(selector, { row }, (value) => ({
      transform: `translateY(${(-100 * (rows - 1 - value.row)) / rows}%)`,
    }))
  }
  /** 一款遊戲：整張 → 封面框 & 徽章 → 封面 → 膠囊 */
  const playGame = (cell: string, motion: GameMotion) => {
    playItem(`${cell} .gamePhone-card`, motion.card)
    playItem(`${cell} .gamePhone-side`, motion.side)
    playItem(`${cell} .gamePhone-window`, motion.window)
    playItem(`${cell} .gamePhone-plate`, motion.plate)
    playItem(`${cell} .gamePhone-cover`, motion.cover)
    playItem(`${cell} .gamePhone-badge`, motion.badge)
    playItem(`${cell} .gamePhone-pill`, motion.pill)
    playStrip(`${cell} .gamePhone-rates`, motion.rate)
    playStrip(`${cell} .gamePhone-amounts`, motion.amount)
  }
  /** 還沒拿到遊戲時的一格：凹槽 → 底板 & 分類圖示 → 空的膠囊 */
  const playBone = (index: number, motion: GameBoneMotion) => {
    const cell = `[data-bone="${index}"]`
    playItem(cell, motion.card)
    playOpacity(`${cell} .gamePhone-well`, motion.well)
    playItem(`${cell} .gamePhone-plate`, motion.plate)
    playOpacity(`${cell} [data-icon="${to}"]`, motion.icon)
    playOpacity(`${cell} .gamePhone-bonePill`, motion.pill)
  }
  /** 播放時一直看得到，由裡面的東西自己決定透明度 */
  const showGrid = (tab: GameTab, zIndex: number) =>
    play(`[data-grid="${tab}"]`, { on: [[0, 1]] }, () => ({
      visibility: "visible",
      zIndex,
    }))

  // 換回還留在畫面上的那一類 → 遊戲都不動
  if (from !== to) {
    if (from) showGrid(from, isBoneOver ? 0 : 1)
    // 這一類沒有遊戲 → 網格一直不出現
    if (!empty) showGrid(to, 2)
    play(".gamePhone-grid--bones", { on: [[0, 1]] }, () => ({
      zIndex: isBoneOver ? 1 : 0,
    }))
    cells.forEach(({ old, next, bone }, index) => {
      const cell = `[data-cell="${index}"]`
      if (bone) playBone(index, bone)
      if (from) playGame(`[data-grid="${from}"] ${cell}`, old)
      if (!empty) playGame(`[data-grid="${to}"] ${cell}`, next)
    })
  }
  if (empty)
    play(
      ".gamePhone-empty",
      {
        opacity: empty.opacity ?? [[0, 1]],
        y: empty.y ?? [[0, 0]],
        scale: empty.scale ?? [[0, 1]],
        squash: empty.squash ?? [[0, 1]],
      },
      ({ opacity, y, scale, squash }) => ({
        visibility: "visible",
        opacity,
        transform: `translateY(${y * unit}px) scale(${scale * (1 + (1 - squash) * 0.8)}, ${scale * squash})`,
      }),
    )

  if (!tabFrom) {
    if (isPanelStill) return
    playItem(".gamePhone-panel", {
      opacity: [
        [0, 0],
        [PANEL_MS, 1, PANEL_EASE],
      ],
      y: [
        [0, PANEL_RISE],
        [PANEL_MS, 0, PANEL_EASE],
      ],
      scale: [
        [0, 0.96],
        [PANEL_MS, 1, PANEL_EASE],
      ],
    })
    return
  }

  play(
    ".gamePhone-marker",
    {
      x: [
        [0, getTabIndex(tabFrom) * TAB_STEP],
        [MARKER_MS, getTabIndex(to) * TAB_STEP, MARKER_SPRING],
      ],
    },
    ({ x }) => ({ transform: `translateX(${x * unit}px)` }),
  )
  const turnOn: TrackKey[] = [
    [0, 0],
    [TAB_MS, 1, TRACK_EASE.out],
  ]
  const turnOff: TrackKey[] = [
    [0, 1],
    [TAB_MS, 0, TRACK_EASE.out],
  ]
  const playTab = (tab: GameTab, on: TrackKey[], off: TrackKey[]) => {
    playOpacity(`[data-tab="${tab}"] .gamePhone-tabFace--on`, on)
    playOpacity(
      `[data-tab="${tab}"] .gamePhone-tabFace:not(.gamePhone-tabFace--on)`,
      off,
    )
  }
  playTab(to, turnOn, turnOff)
  playTab(tabFrom, turnOff, turnOn)
}
