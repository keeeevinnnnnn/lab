import { createTrackPlayer, TRACK_EASE, type TrackKey } from "../../tracks"
import { buildClaimAllScene } from "../ClaimAllDemo/animations"
import { placeBelt } from "../ClaimAllDemo/detail/plans/belt"
import { showClaimAll } from "../ClaimAllDemo/detail/plans/shared"
import { LEVEL_STAMP, type LevelPlan } from "./plan"

/** 整段：開窗 → 一關一關加 → 關窗入帳，等級標籤跟著走 */
export const buildLevelScene = (
  plan: LevelPlan,
  stage: HTMLElement,
  track: (animation: Animation) => void,
) => {
  buildClaimAllScene(plan, stage, track)
  const { marks, endAt } = plan
  if (!marks) return
  const { way, frame, beats, slide, turn, stamp } = marks
  const play = createTrackPlayer({ stage, endAt, track })
  /** 畫面現在一格是幾 px */
  const unit =
    (stage.querySelector<HTMLElement>(".claimPhone-view")?.offsetWidth ?? 390) /
    390

  play(`.levelMarks--${way}`, frame, ({ x, opacity }) => ({
    opacity,
    transform: `translateX(${x * unit}px)`,
  }))
  // 一塊牌：牌與旁邊的金額各是一長條，一次露一格
  if (way === "swap") {
    play(".levelMarks-strip", { turn }, (value) => ({
      transform: `translateY(${(-100 * value.turn) / beats.length}%)`,
    }))
    play(".levelMarks-tagFrame", { stamp }, (value) => ({
      transform: `scale(${1 + (value.stamp - 1) * 0.6})`,
    }))
    return
  }
  beats.forEach((at, index) => {
    const mark = `.levelMarks--${way} [data-mark="${index}"]`
    if (way === "belt") {
      play(mark, { slide }, (value) => {
        const { x, scale, opacity } = placeBelt(index, value.slide)
        return {
          opacity,
          transform: `translateX(${x * unit}px) scale(${scale})`,
        }
      })
      return
    }
    // 全部排開 & 最多加三次：輪到的那一顆亮起來、蓋一下
    const light: TrackKey[] = index
      ? [
          [0, LEVEL_STAMP.dim],
          [at, 1, TRACK_EASE.step],
        ]
      : showClaimAll(at)
    const size: TrackKey[] = index
      ? [
          [0, 1],
          [at, LEVEL_STAMP.from, TRACK_EASE.step],
          [at + LEVEL_STAMP.ms, 1, TRACK_EASE.out],
        ]
      : [[0, 1]]
    play(mark, { light, size }, (value) => ({
      opacity: value.light,
      transform: `scale(${value.size})`,
    }))
  })
}
