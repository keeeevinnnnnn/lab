import { defineTrackEase, TRACK_EASE, type TrackKey } from "../../../../tracks"
import type { ClaimAllScene } from "../../plans/types"
import { startTrack } from "./shared"

const { inOut } = TRACK_EASE

/** 等級標籤退場：最後一拍後多久開始、多久（ms）、往左走多遠（px） */
const LEAVE = { at: 170, ms: 120, x: -100 }
/** YOU HAVE WON! 滑進來：最後一拍後多久開始、多久、淡入多久（ms）、從右邊多遠（px） */
const ENTER = { at: 240, ms: 240, fadeMs: 90, x: 158 }
/** 滑到正中間後脹多大、多久最大、多久收完（ms） */
const SWELL = { scale: 1.07, upMs: 70, downMs: 150 }
/** 掃過字的那道光：最後一拍後多久開始、多久（ms）、從哪掃到哪（px） */
const SHINE = { at: 540, ms: 300, from: -62, to: 172 }

/** 標籤越走越快離開 */
const LEAVE_EASE = defineTrackEase(0.4, 0, 0.7, 0.5)
/** 字一進來就快，慢慢停 */
const ENTER_EASE = defineTrackEase(0.15, 0.75, 0.25, 1)
/** 光中間快、兩頭慢 */
const SHINE_EASE = defineTrackEase(0.4, 0, 0.4, 1)

/** 最後一拍之後多久，YOU HAVE WON! 全部播完（ms） */
export const STACK_WON_MS = SHINE.at + SHINE.ms

/** 給開發看的規則：標籤換成 YOU HAVE WON!，都從最後一關加完算起 */
export const WON_RULE = `- 最後一關加完過 ${LEAVE.at}：整排標籤往左走 ${-LEAVE.x}px 淡掉，${LEAVE.ms} 走完（${LEAVE_EASE.text}）
- 過 ${ENTER.at}：YOU HAVE WON! 從右邊 ${ENTER.x}px 滑到正中間，${ENTER.ms} 滑完（${ENTER_EASE.text}），前 ${ENTER.fadeMs} 淡入；停住後脹到 ${SWELL.scale}，${SWELL.upMs} 脹起來、${SWELL.downMs} 收回
- 過 ${SHINE.at}：一道光從左到右掃過字，${SHINE.ms} 掃完，只掃一次；用文字圖當遮罩，光只落在字上
- 字外面包一層兩頭淡掉的遮罩，滑進來時不會蓋到旁邊的圖；遮罩自己不動`

/** 最後一拍之後：標籤怎麼往左離開 & YOU HAVE WON! 怎麼滑進來 */
export const showWon = (at: number) => {
  const leave: { x: TrackKey[]; opacity: TrackKey[] } = {
    x: startTrack(at + LEAVE.at, [
      [0, 0],
      [LEAVE.ms, LEAVE.x, LEAVE_EASE],
    ]),
    opacity: startTrack(at + LEAVE.at, [
      [0, 1],
      [LEAVE.ms, 0, LEAVE_EASE],
    ]),
  }
  const parts: ClaimAllScene["parts"] = {
    won: {
      opacity: startTrack(at + ENTER.at, [
        [0, 0],
        [ENTER.fadeMs, 1],
      ]),
      x: startTrack(at + ENTER.at, [
        [0, ENTER.x],
        [ENTER.ms, 0, ENTER_EASE],
      ]),
      scale: startTrack(at + ENTER.at + ENTER.ms, [
        [0, 1],
        [SWELL.upMs, SWELL.scale, inOut],
        [SWELL.upMs + SWELL.downMs, 1, inOut],
      ]),
    },
    shine: {
      x: startTrack(at + SHINE.at, [
        [0, SHINE.from],
        [SHINE.ms, SHINE.to, SHINE_EASE],
      ]),
    },
  }
  return { leave, parts }
}
