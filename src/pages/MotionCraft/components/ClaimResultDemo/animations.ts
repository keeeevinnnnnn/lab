import {
  createTrackPlayer,
  playTracks,
  type TrackKey,
  type TrackPlayer,
} from "../../tracks"
import { RESULT_PARTS, RESULT_PHONE_WIDTH } from "./constants"
import type { ResultMotion, ResultScene } from "./plans/types"

/** 減少動態：結果窗淡入、淡出多久（ms） */
const CALM_MS = 200
/** 翻到側面時最薄剩多少 */
const FLIP_THIN = 0.12

/** 沒寫到的軌道：不移動、原本大小 */
const STILL: TrackKey[] = [[0, 0]]
const FULL: TrackKey[] = [[0, 1]]

/** 使用者有沒有開減少動態 */
export const isResultCalm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** 讓一樣東西照時間表動，有寫到的才建立；unit 是設計稿 1px 在畫面上是幾 px */
export const playMotion = (
  play: TrackPlayer,
  selector: string,
  { opacity, ...motion }: ResultMotion,
  unit: number,
) => {
  if (opacity) play(selector, { opacity }, (value) => value)
  if (!Object.values(motion).some(Boolean)) return
  const { x = STILL, y = STILL, tilt = STILL, flip = STILL } = motion
  const { scale = FULL, scaleX = FULL, scaleY = FULL } = motion
  play(selector, { x, y, tilt, flip, scale, scaleX, scaleY }, (value) => {
    const face = Math.max(FLIP_THIN, Math.abs(Math.cos(Math.PI * value.flip)))
    return {
      transform: [
        `translate(${value.x * unit}px, ${value.y * unit}px)`,
        `rotate(${value.tilt}deg)`,
        `scale(${value.scale * value.scaleX}, ${value.scale * value.scaleY * face})`,
      ].join(" "),
    }
  })
}

type BuildSceneOptions = {
  /** 畫面的根元素 */
  stage: HTMLElement
  /** 時間表 */
  scene: ResultScene
  /** 全部播完（ms） */
  endAt: number
  /** 登記動畫 */
  track: (animation: Animation) => void
}

/** 在一個畫面上照時間表建立所有動畫 */
export const buildResultScene = ({
  stage,
  scene,
  endAt,
  track,
}: BuildSceneOptions) => {
  const view = stage.querySelector<HTMLElement>(".resultPhone-view") ?? stage
  const unit = view.offsetWidth / RESULT_PHONE_WIDTH
  const play = createTrackPlayer({ stage, endAt, track })
  RESULT_PARTS.forEach(({ part, selector }) => {
    const motion = scene[part]
    if (motion) playMotion(play, selector, motion, unit)
  })
}

/** 播一段；減少動態時直接是這一段最後的樣子 */
export const playResultScene = (
  stage: HTMLElement,
  scene: ResultScene,
  endAt: number,
  rate: number,
) => {
  const motion = playTracks({
    endAt,
    rate,
    resumeAt: endAt - 1,
    build: (track) => buildResultScene({ stage, scene, endAt, track }),
  })
  if (isResultCalm()) motion.resume()
  return motion
}

/** 減少動態：結果窗與壓暗一起淡入 */
export const fadeResultWindow = (stage: HTMLElement) =>
  stage
    .querySelectorAll(".resultPhone-mask, .resultPhone-dialog")
    .forEach((element) => element.animate({ opacity: [0, 1] }, CALM_MS))
