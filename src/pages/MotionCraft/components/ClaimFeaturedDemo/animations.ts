import {
  createTrackPlayer,
  playTracks,
  TRACK_EASE,
  type TrackKey,
} from "../../tracks"
import { playClaimMotion } from "../ClaimBankDemo/components/ClaimAllWindow/animations"
import type {
  ClaimMotion,
  ClaimWindowPlan,
} from "../ClaimBankDemo/components/ClaimAllWindow/plans"
import { playMotion } from "../ClaimResultDemo/animations"
import type { ResultScene } from "../ClaimResultDemo/plans/types"
import {
  FEATURED_PARTS,
  FEATURED_PHONE_WIDTH,
  type FeaturedPart,
} from "./constants"
import { mapValues } from "lodash"

/** 減少動態：壓暗淡入、淡出多久（ms） */
const CALM_MS = 200

/** 按 Confirm 之後會動的東西：在畫面上的 class */
const LEAVE_PARTS: Omit<FeaturedPart, "label">[] = [
  { part: "mask", selector: ".featuredPhone-mask" },
  { part: "card", selector: ".featuredPage-row--before .featuredPage-card" },
  { part: "next", selector: ".featuredPage-row--after" },
]

/** 設計稿 1px 在畫面上是幾 px */
export const getFeaturedUnit = (stage: HTMLElement) => {
  const view = stage.querySelector<HTMLElement>(".featuredPhone-view") ?? stage
  return view.offsetWidth / FEATURED_PHONE_WIDTH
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
  /** 時間表裡的名稱各對到畫面上哪裡 */
  parts?: Omit<FeaturedPart, "label">[]
}

/** 在一個畫面上照時間表建立所有動畫 */
export const buildFeaturedScene = ({
  stage,
  scene,
  endAt,
  track,
  parts = FEATURED_PARTS,
}: BuildSceneOptions) => {
  const unit = getFeaturedUnit(stage)
  const play = createTrackPlayer({ stage, endAt, track })
  parts.forEach(({ part, selector, isSwitch }) => {
    const motion = scene[part]
    if (!motion) return
    if (!isSwitch) return playMotion(play, selector, motion, unit)
    const { opacity = [] } = motion
    play(selector, { opacity }, (value) => ({
      visibility: value.opacity ? "visible" : "hidden",
    }))
  })
}

type BuildWindowOptions = Omit<BuildSceneOptions, "scene" | "parts"> & {
  /** 一鍵領取的窗自己的時間表 */
  claim: ClaimWindowPlan
  /** 哪一刻打開（ms） */
  openAt: number
}

/** 對照頁：一鍵領取的窗在 openAt 打開，照它自己的時間表走 */
export const buildFeaturedWindow = ({
  stage,
  claim: { motions, drops, levels, chars },
  openAt,
  endAt,
  track,
}: BuildWindowOptions) => {
  const unit = getFeaturedUnit(stage)
  const play = createTrackPlayer({ stage, endAt, track })
  /** 整份往後移到打開的那一刻 */
  const playLater = (selector: string, motion: ClaimMotion) =>
    playClaimMotion(
      play,
      selector,
      mapValues(motion, (keys) =>
        keys?.map(([ms, value, ease]): TrackKey => [ms + openAt, value, ease]),
      ),
      unit,
    )
  const playAll = (name: string, list: ClaimMotion[]) =>
    list.forEach((item, index) => playLater(`[data-${name}="${index}"]`, item))
  const shown: TrackKey[] = [
    [0, 0],
    [openAt, 1, TRACK_EASE.step],
  ]
  play(".featuredPhone-dialog > *", { opacity: shown }, (value) => value)
  Object.entries(motions).forEach(([part, item]) =>
    playLater(`.claimAllWindow-${part}`, item),
  )
  playAll("drop", drops)
  playAll("level", levels)
  playAll("char", chars)
}

type PlaySceneOptions = Omit<BuildSceneOptions, "track" | "parts"> & {
  /** 播放速度 */
  rate: number
  /** 減少動態：直接是這一段最後的樣子 */
  isCalm: boolean
}

/** 播一段等結果、領到或沒領到 */
export const playFeaturedScene = ({
  rate,
  isCalm,
  ...options
}: PlaySceneOptions) => {
  const { endAt } = options
  const motion = playTracks({
    endAt,
    rate,
    resumeAt: endAt - 1,
    build: (track) => buildFeaturedScene({ ...options, track }),
  })
  if (isCalm) motion.resume()
  return motion
}

/** 播按 Confirm 之後，窗後面的大精選 */
export const playFeaturedLeave = ({
  rate,
  ...options
}: Omit<PlaySceneOptions, "isCalm">) =>
  playTracks({
    endAt: options.endAt,
    rate,
    build: (track) =>
      buildFeaturedScene({ ...options, track, parts: LEAVE_PARTS }),
  })

/** 減少動態：壓暗跟著窗淡入、淡出 */
export const fadeFeaturedMask = (stage: HTMLElement, isOpen: boolean) =>
  stage
    .querySelector(".featuredPhone-mask")
    ?.animate({ opacity: isOpen ? [0, 1] : [1, 0] }, CALM_MS)
