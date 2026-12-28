import { defineTrackEase, moveTrack, TRACK_EASE } from "../../../../tracks"
import type { PickAsk } from "../../constants"
import type { PickCardMotion, PickPlan } from "../../plans/types"
import { getPickShakeKeys, RAISE_RULE, raisePick } from "./raise"
import {
  finishPickPlan,
  getPickGoAt,
  getPickHopKeys,
  openPickRival,
  PICK_EASE,
  PICK_RIVAL_RULE,
  returnPick,
  standPicks,
} from "./shared"

const { out, inOut } = TRACK_EASE

/** 最早什麼時候翻，對手那張要先翻好（ms） */
const TURN_AT = 620
/** 再舉高、轉到側面：多久（ms）、舉多高、歪剩幾度、放大多少；到這裡為止贏輸都一樣 */
const SIDE = { ms: 150, lift: 1.5, tilt: -2, scale: 1.04 }
/** 贏了：從側面拍到桌上要多久（ms）、壓到多小、拍完多停多久才出結果（ms） */
const SLAM = { ms: 120, scale: 0.96, restMs: 80 }
/** 輸了：慢慢翻開、輕輕放下，各要多久（ms） */
const LAY = { turnMs: 260, landMs: 320 }
/** 拍下去，對手那張跟著跳：彈多高、歪幾度、多久（ms） */
const HOP = { lift: 0.45, tilt: 3, ms: 190 }
/** 翻面的曲線：轉到側面越來越快 → 一把拍下，或慢慢停下來 */
const TURN_EASE = {
  side: defineTrackEase(0.5, 0, 0.8, 0.6),
  slam: defineTrackEase(0.3, 0.44, 0.6, 1),
  lay: defineTrackEase(0.2, 0.7, 0.3, 1),
}

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const ANSWER_WAIT = `${PICK_RIVAL_RULE}
${RAISE_RULE}
- 贏或輸：最早 ${TURN_AT} 開始翻。再舉高、轉到側面的這 ${SIDE.ms} 贏輸要完全一樣，不然看舉多高就猜得到
- 贏了：從側面用 ${SLAM.ms} 一把拍到桌上，翻開的瞬間就是拍下的瞬間；窗震一下，對手那張跟著跳，多停 ${SLAM.restMs} 再出結果
- 輸了：用 ${LAY.turnMs} 慢慢翻開、${LAY.landMs} 輕輕放下，窗不震
- 沒領到：對手那張轉回背面、自己那張放下；同一筆再領一次，對手要是同一張牌
- 連著領好幾張時，只有第一張讓窗震`

/** 贏才拍下：對手那張先翻開 → 自己那張拿起來等 → 贏了一把拍下，輸了輕輕放下 */
export const buildAnswer = (ask: PickAsk): PickPlan => {
  const { result } = ask
  const goAt = getPickGoAt(ask, TURN_AT)
  const raised = raisePick(goAt)
  const rival = openPickRival()

  if (result === "failed")
    return finishPickPlan(ask, {
      mine: returnPick(raised, goAt, 220),
      other: returnPick(rival, goAt, 220),
      openAt: goAt,
    })

  const isWin = result === "win"
  const sideAt = goAt + SIDE.ms
  const turnedAt = sideAt + (isWin ? SLAM.ms : LAY.turnMs)
  const landAt = sideAt + (isWin ? SLAM.ms : LAY.landMs)
  const mine: PickCardMotion = {
    ...raised,
    lift: [
      ...moveTrack(raised.lift, goAt, SIDE.ms, SIDE.lift, PICK_EASE.rise),
      [landAt, 0, isWin ? PICK_EASE.fall : inOut],
    ],
    tilt: [
      ...moveTrack(raised.tilt, goAt, SIDE.ms, SIDE.tilt, inOut),
      [landAt, 0, inOut],
    ],
    angle: [
      ...moveTrack(raised.angle, goAt, SIDE.ms, 90, TURN_EASE.side),
      [turnedAt, 180, isWin ? TURN_EASE.slam : TURN_EASE.lay],
    ],
    scale: [
      ...moveTrack(raised.scale, goAt, SIDE.ms, SIDE.scale),
      isWin ? [landAt, SLAM.scale, PICK_EASE.fall] : [landAt, 1, inOut],
    ],
  }
  const hopped: PickCardMotion = {
    ...rival,
    lift: [...rival.lift, ...getPickHopKeys(landAt, HOP.lift, HOP.ms)],
    tilt: [
      [landAt, 0],
      [landAt + HOP.ms * 0.45, HOP.tilt, out],
      [landAt + HOP.ms, 0, inOut],
    ],
  }
  return finishPickPlan(ask, {
    ...standPicks({ mine, other: isWin ? hopped : rival }, turnedAt, isWin),
    ...(isWin && { shake: getPickShakeKeys(landAt) }),
    openAt: turnedAt + (isWin ? SLAM.restMs : 0),
  })
}
