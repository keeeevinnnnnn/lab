import {
  loopTrack,
  moveTrack,
  TRACK_EASE,
  type TrackStep,
} from "../../../../tracks"
import type { PickAsk } from "../../constants"
import { createMinePick } from "../../plans/common"
import type { PickPlan } from "../../plans/types"
import {
  finishPickPlan,
  getPickGoAt,
  openPickRival,
  PICK_EASE,
  PICK_RIVAL_RULE,
  returnPick,
  standPicks,
} from "./shared"

const { out, inOut, sine } = TRACK_EASE

/** 自己那張：最早什麼時候翻、翻多久（ms）、翻過頭幾度、多久轉回來（ms）、提多高 */
const MINE = { at: 620, ms: 300, over: 187, backMs: 100, lift: 1, landMs: 330 }
/** 自己那張等著的時候：離桌多高、先側過去幾度 */
const HOLD = { lift: 0.5, angle: -16 }
/** 等的時候一輪依序：花多久（ms）、側到幾度；第三下側最多，像忍不住要翻 */
const SWAYS: TrackStep[] = [
  [550, -24, sine],
  [550, -8, sine],
  [420, -48, sine],
  [520, -16, sine],
]

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const RIVAL_WAIT = `${PICK_RIVAL_RULE}
- 自己那張停在離桌 ${HOLD.lift}，往反方向側過去 ${-HOLD.angle} 度，像要翻又還沒翻
- 等的時候一輪依序側到 ${SWAYS.map(([, angle]) => -angle).join("、")} 度，各花 ${SWAYS.map(([ms]) => ms).join("、")}，一直重複；側最多的那一下像忍不住要翻
- 贏或輸：從當下的角度接著翻開，最早 ${MINE.at} 開始
- 沒領到：對手那張轉回背面、自己那張放下；同一筆再領一次，對手要是同一張牌`

/** 先翻對手：對手那張先翻開 → 自己那張懸著等 → 結果回來才翻 */
export const buildRival = (ask: PickAsk): PickPlan => {
  const { result } = ask
  const goAt = getPickGoAt(ask, MINE.at)
  const mine = createMinePick({
    lift: [
      [30, 0],
      [200, HOLD.lift, PICK_EASE.rise],
    ],
    angle: loopTrack(
      [
        [440, 0],
        [MINE.at, HOLD.angle, inOut],
      ],
      SWAYS,
      goAt,
    ),
  })
  const other = openPickRival()

  if (result === "failed")
    return finishPickPlan(ask, {
      mine: returnPick(mine, goAt, 180),
      other: returnPick(other, goAt, 220),
      openAt: goAt,
    })

  const landAt = goAt + MINE.landMs
  const opened = {
    ...mine,
    lift: [
      ...moveTrack(mine.lift, goAt, 140, MINE.lift, PICK_EASE.rise),
      [landAt, 0, inOut],
    ],
    angle: [
      ...moveTrack(mine.angle, goAt, MINE.ms, MINE.over, PICK_EASE.flip),
      [goAt + MINE.ms + MINE.backMs, 180, out],
    ],
  } satisfies PickPlan["mine"]
  return finishPickPlan(ask, {
    ...standPicks({ mine: opened, other }, landAt, result === "win"),
    openAt: landAt,
  })
}
