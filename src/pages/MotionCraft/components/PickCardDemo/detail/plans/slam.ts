import { defineTrackEase, moveTrack, TRACK_EASE } from "../../../../tracks"
import type { PickAsk } from "../../constants"
import { createOtherPick, PICK_OTHER_SHADE } from "../../plans/common"
import type { PickCardMotion, PickPlan } from "../../plans/types"
import { getPickShakeKeys, RAISE_RULE, raisePick } from "./raise"
import {
  finishPickPlan,
  getPickGoAt,
  getPickHopKeys,
  PICK_EASE,
  returnPick,
  standPicks,
} from "./shared"

const { out, inOut } = TRACK_EASE

/** 最早什麼時候翻（ms） */
const TURN_AT = 430
/** 在空中翻面：翻多久（ms）、舉到多高、放大多少、多久到最高（ms） */
const TURN = { ms: 230, lift: 1.5, scale: 1.04, topMs: 200 }
/** 從開始翻到拍在桌上（ms） */
const HIT_MS = 320
/** 對手那張等著的時候：縮到多小、暗多少、多久（ms） */
const REST = { scale: 0.94, shade: 0.35, ms: 230 }
/** 對手那張被震起來：彈多高、歪幾度、翻多久（ms） */
const HOP = { lift: 0.65, tilt: 4, ms: 230 }
/** 在空中翻面用的曲線 */
const TURN_EASE = defineTrackEase(0.4, 0, 0.5, 1)
/** 被震到才翻開：一下就轉過去 */
const HOP_EASE = defineTrackEase(0.3, 0, 0.5, 1)

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const SLAM_WAIT = `${RAISE_RULE}
- 贏或輸：最早 ${TURN_AT} 開始翻。從當下的樣子再往上舉，在空中翻面 ${TURN.ms}，${HIT_MS} 時拍在桌上；輸了也一樣用力，不然對手那張還沒翻開就先洩漏了
- 對手那張退後變暗，自己的牌拍到桌上那一刻才彈起來翻開，不自己先動
- 沒領到：不翻，放回桌上
- 連著領好幾張時，只有第一張讓窗震`

/** 拿起拍下：整張拿起來等 → 結果回來在空中翻面 → 拍回桌上，把對手那張震得翻開 */
export const buildSlam = (ask: PickAsk): PickPlan => {
  const { result } = ask
  const goAt = getPickGoAt(ask, TURN_AT)
  const raised = raisePick(goAt)
  const rest = createOtherPick({
    scale: [
      [30, 1],
      [30 + REST.ms, REST.scale, out],
    ],
    shade: [
      [30, PICK_OTHER_SHADE],
      [30 + REST.ms, REST.shade, out],
    ],
  })

  if (result === "failed")
    return finishPickPlan(ask, {
      mine: returnPick(raised, goAt, 220),
      other: returnPick(rest, goAt, 220),
      openAt: goAt,
    })

  const hitAt = goAt + HIT_MS
  const openAt = hitAt + HOP.ms
  const mine: PickCardMotion = {
    ...raised,
    lift: [
      ...moveTrack(raised.lift, goAt, TURN.topMs, TURN.lift, PICK_EASE.rise),
      [hitAt, 0, PICK_EASE.fall],
    ],
    tilt: moveTrack(raised.tilt, goAt, HIT_MS, 0, inOut),
    angle: moveTrack(raised.angle, goAt, TURN.ms, 180, TURN_EASE),
    scale: [
      ...moveTrack(raised.scale, goAt, TURN.topMs, TURN.scale),
      [hitAt, 0.96, PICK_EASE.fall],
      [hitAt + 90, 1.03, out],
      [hitAt + 180, 1, inOut],
    ],
  }
  const other: PickCardMotion = {
    ...rest,
    scale: moveTrack(rest.scale, hitAt, 200, 1),
    shade: moveTrack(rest.shade, hitAt, 200, 0),
    lift: getPickHopKeys(hitAt, HOP.lift, HOP.ms),
    tilt: [
      [hitAt, 0],
      [hitAt + HOP.ms * 0.45, HOP.tilt, out],
      [openAt, 0, inOut],
    ],
    angle: [
      [hitAt, 0],
      [openAt, 180, HOP_EASE],
    ],
  }
  return finishPickPlan(ask, {
    ...standPicks({ mine, other }, openAt, result === "win"),
    shake: getPickShakeKeys(hitAt),
    openAt,
  })
}
