import {
  cutTrack,
  loopTrack,
  moveTrack,
  TRACK_EASE,
  type TrackKey,
  type TrackStep,
} from "../../../../tracks"
import type { PickAsk } from "../../constants"
import {
  createMinePick,
  createOtherPick,
  PICK_OTHER_SHADE,
} from "../../plans/common"
import type { PickCardMotion, PickPlan } from "../../plans/types"
import {
  finishPickPlan,
  getPickGoAt,
  getPickHopKeys,
  PICK_EASE,
  returnPick,
  standPicks,
} from "./shared"

const { out, inOut } = TRACK_EASE

/** 推近：放大到多少、多久（ms） */
const PUSH = { at: 30, zoom: 1.12, ms: 460 }
/** 推近之後像心跳，一輪依序：花多久（ms）、放大到多少；連跳兩下再歇一下 */
const BEATS: TrackStep[] = [
  [180, 1.12],
  [110, 1.137, out],
  [140, 1.122, inOut],
  [120, 1.15, out],
  [330, 1.12, inOut],
  [240, 1.12],
]
/** 旁邊壓多暗、多久，等得久再慢慢深到多少、多久（ms） */
const DARK = { value: 0.62, ms: 340, more: 0.78, moreMs: 2400 }
/** 最早什麼時候翻（ms） */
const TURN_AT = 500
/** 翻一張要多久、自己那張晚多久（ms）、彈多高 */
const TURN = { ms: 360, lag: 300, lift: 0.8 }
/** 開始比大小之後，隔多久燈亮回來、多久退回原本大小（ms） */
const LIGHT = { lag: 110, ms: 300 }
/** 沒領到：退回來、燈亮回來要多久（ms） */
const BACK_MS = 220

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const FOCUS_WAIT = `- 旁邊 ${DARK.ms} 壓暗到 ${DARK.value}，等得久再用 ${DARK.moreMs} 慢慢深到 ${DARK.more}
- 兩張牌當成一組放大到 ${PUSH.zoom} 倍，中心在這一組往下九成的地方，才不會壓到下面補的那行字
- 之後像心跳：一輪依序放大到 ${BEATS.map(([, zoom]) => zoom).join("、")}，各花 ${BEATS.map(([ms]) => ms).join("、")}，一直重複
- 贏或輸：對手那張先翻、自己那張晚 ${TURN.lag}，最早 ${TURN_AT} 開始；比完大小燈才亮回來，結果同時出現
- 沒領到：不翻，退回原本大小、燈亮回來`

/** 推近揭曉：旁邊暗下來、鏡頭推近兩張牌等 → 結果回來翻開 → 比完大小燈亮回來 */
export const buildFocus = (ask: PickAsk): PickPlan => {
  const { result } = ask
  const goAt = getPickGoAt(ask, TURN_AT)
  const zoom = loopTrack(
    [
      [PUSH.at, 1],
      [PUSH.ms, PUSH.zoom, PICK_EASE.rise],
    ],
    BEATS,
    goAt,
  )
  const darkAt = PUSH.at + DARK.ms
  const dark = cutTrack(
    [
      [PUSH.at, 0],
      [darkAt, DARK.value, out],
      [darkAt + DARK.moreMs, DARK.more, inOut],
    ],
    goAt,
  )
  const mine = createMinePick({})
  const other = createOtherPick({
    shade: [
      [PUSH.at, PICK_OTHER_SHADE],
      [darkAt, 0, out],
    ],
  })

  if (result === "failed")
    return finishPickPlan(ask, {
      mine,
      other: returnPick(other, goAt, BACK_MS),
      zoom: moveTrack(zoom, goAt, BACK_MS, 1, inOut),
      dark: moveTrack(dark, goAt, BACK_MS, 0, inOut),
      openAt: goAt,
    })

  /** 從某一刻開始翻開 */
  const open = (motion: PickCardMotion, at: number): PickCardMotion => ({
    ...motion,
    lift: getPickHopKeys(at, TURN.lift, TURN.ms),
    angle: [
      [at, 0],
      [at + TURN.ms, 180, PICK_EASE.flip],
    ],
  })
  const openAt = goAt + TURN.lag + TURN.ms
  const lightAt = openAt + LIGHT.lag
  /** 心跳停在原本推近的大小，再跟著燈一起退回去 */
  const calmed: TrackKey[] = moveTrack(zoom, goAt, 140, PUSH.zoom)
  return finishPickPlan(ask, {
    ...standPicks(
      { mine: open(mine, goAt + TURN.lag), other: open(other, goAt) },
      openAt,
      result === "win",
    ),
    zoom: moveTrack(calmed, lightAt, LIGHT.ms, 1, inOut),
    dark: moveTrack(dark, lightAt, LIGHT.ms, 0, inOut),
    openAt,
  })
}
