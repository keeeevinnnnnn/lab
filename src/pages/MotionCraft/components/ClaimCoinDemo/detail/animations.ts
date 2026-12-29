import { buildLandingScene, buildUnclaimedScene } from "../landing"
import { CLAIM_TOAST_MS } from "./constants"
import { readClaimFaces } from "./faces"
import type { ClaimPlan } from "./plans"
import { type ClaimAsk, type ClaimKey, readClaimTrack } from "./tracks"
import { clamp } from "lodash"

/** 有曲線的段落每隔幾毫秒取一格 */
const SAMPLE_MS = 8
/** 瞬間切換的前一格離切換那一刻多近（ms） */
const STEP_MS = 0.01
/** 兩頭各往中間移多少會剛好藏在補的那顆圓後面，佔按鈕圖寬的百分比 */
const GATHER_SHIFT = 36.8
/** 打開到幾成寬就換成整張圖，中間的字才不會缺一塊 */
const WHOLE_WIDTH = 0.9
/** 圓的半徑，壓扁時靠它讓下緣貼著原位 */
const RADIUS = 15
/** 補的那顆圓：收合到幾成開始出現、到幾成完全蓋住兩頭 */
const ROUND = { from: 0.55, full: 0.85 }
/** 補的那顆圓剛出現時多大，跟按鈕看得到的高一樣 */
const ROUND_SIZE = 0.83
/** 離地超過這個高度就不用再貼著原位 */
const LIFTED_Y = 8
/** 離地多高時影子才完全出現 */
const SHADOW_FULL_Y = 9
/** 離地多高時影子縮到最小 */
const SHADOW_FAR_Y = 60

type ClaimSceneOptions = {
  /** 手機畫面 */
  stage: HTMLElement
  /** 這一種過渡在這一次的時間表 */
  plan: ClaimPlan
  /** 這一次怎麼回 */
  ask: ClaimAsk
  /** 登記動畫 */
  track: (animation: Animation) => void
}

/** 幾條軌道合起來要取哪些時刻：有曲線的段落密集取，等速與不動的只取頭尾 */
const getSampleTimes = (...tracks: ClaimKey[][]) =>
  tracks.flatMap((keys) =>
    keys.flatMap(([to, , ease], index) => {
      if (!ease || !index) return [to]
      const from = keys[index - 1][0]
      const count = Math.max(1, Math.ceil((to - from) / SAMPLE_MS))
      return Array.from(
        { length: count },
        (_, step) => from + ((to - from) * (step + 1)) / count,
      )
    }),
  )

/** 瞬間切換的時刻：前一格與那一刻各取一次，中間才不會漸變 */
const getStepTimes = (...times: number[]) =>
  times.flatMap((ms) => [ms - STEP_MS, ms])

/** 離地多高；還在地上就往下補一點，壓扁時下緣才貼得住原位 */
const getGroundedY = (y: number, scaleY: number) => {
  const near = Math.min(1, Math.max(0, 1 + y / LIFTED_Y))
  return y + (1 - Math.min(1, scaleY)) * RADIUS * near
}

/** 讓一支手機上的元素照每一刻算出來的樣子動 */
const createPlayer = ({ stage, plan, track }: ClaimSceneOptions) => {
  const { endAt } = plan

  const play = (
    selector: string,
    times: number[],
    draw: (ms: number) => Keyframe,
  ) => {
    const frames = [...new Set([0, ...times, endAt])]
      .filter((ms) => ms >= 0 && ms <= endAt)
      .sort((a, b) => a - b)
      .map((ms) => ({ ...draw(ms), offset: ms / endAt }))
    stage
      .querySelectorAll(selector)
      .forEach((element) =>
        track(element.animate(frames, { duration: endAt, fill: "both" })),
      )
  }

  /** 條件成立時才看得到，逐毫秒看一次 */
  const toggle = (selector: string, isOn: (ms: number) => boolean) => {
    const times: number[] = []
    for (let ms = 1; ms <= endAt; ms++)
      if (isOn(ms) !== isOn(ms - 1)) times.push(ms)
    play(selector, getStepTimes(...times), (ms) => ({
      opacity: Number(isOn(Math.floor(ms))),
    }))
  }

  /** 按鈕的兩頭跟著收合的程度移動；快打開完時換成整張圖，一起撐到原本的寬度 */
  const gather = (selector: string, keys: ClaimKey[]) => {
    const read = readClaimTrack(keys)
    const times = getSampleTimes(keys)
    /** 補的那顆圓出現了多少 */
    const readRound = (ms: number) =>
      clamp((read(ms) - ROUND.from) / (ROUND.full - ROUND.from), 0, 1)
    const slide = (side: "left" | "right", sign: number) =>
      play(`${selector} .taskCard-half--${side} i`, times, (ms) => ({
        transform: `translateX(${sign * read(ms) * GATHER_SHIFT}%)`,
        // 圓完全出現之後兩頭不用留著，按鈕圖的影子才不會露在圓的下面
        opacity: read(ms) > 0.98 ? 0 : 1,
      }))
    slide("left", 1)
    slide("right", -1)
    play(`${selector} .taskCard-round`, times, (ms) => ({
      opacity: readRound(ms),
      transform: `scale(${ROUND_SIZE + (1 - ROUND_SIZE) * readRound(ms)})`,
    }))

    const [openAt] = keys[keys.length - 2]
    const [, opened] = keys[keys.length - 1]
    if (opened > 0) return
    const readWidth = (ms: number) => 1 - (read(ms) * GATHER_SHIFT * 2) / 100
    const isWhole = (ms: number) => ms > openAt && readWidth(ms) >= WHOLE_WIDTH
    play(`${selector} .taskCard-whole`, times, (ms) => ({
      transform: `scaleX(${readWidth(ms)})`,
    }))
    toggle(`${selector} .taskCard-whole`, isWhole)
    toggle(`${selector} .taskCard-half`, (ms) => !isWhole(ms))
  }

  return { play, toggle, gather }
}

type ClaimPlayer = ReturnType<typeof createPlayer>

/** 變形的那一顆：兩頭收合 → 左右位移 → 上下位移與大小 → 翻面 */
const animateMorph = (
  { play, toggle, gather }: ClaimPlayer,
  plan: ClaimPlan,
  { isClaimed }: ClaimAsk,
) => {
  const { goneAt, isVertical } = plan
  const readX = readClaimTrack(plan.x)
  const readY = readClaimTrack(plan.y)
  const readAngle = readClaimTrack(plan.angle)
  const readScaleX = readClaimTrack(plan.scaleX)
  const readScaleY = readClaimTrack(plan.scaleY)
  const readOpacity = readClaimTrack(plan.opacity)

  gather(".taskCard-ball", plan.gather)
  play(".taskCard-morph", getSampleTimes(plan.x), (ms) => ({
    transform: `translateX(${readX(ms)}px)`,
  }))
  play(
    ".taskCard-lift",
    getSampleTimes(plan.y, plan.scaleX, plan.scaleY),
    (ms) => {
      const scaleY = readScaleY(ms)
      return {
        transform: `translateY(${getGroundedY(readY(ms), scaleY)}px) scale(${readScaleX(ms)}, ${scaleY})`,
      }
    },
  )
  play(".taskCard-spin", getSampleTimes(plan.angle), (ms) => ({
    transform: isVertical
      ? `perspective(420px) rotateX(${-readAngle(ms)}deg)`
      : `perspective(420px) rotateY(${readAngle(ms)}deg)`,
  }))

  // 按下去的那一刻，領取鈕換成變形的那一顆；沒領到時換回來
  play(
    ".taskCard-morph",
    [...getStepTimes(1, goneAt), ...getSampleTimes(plan.opacity)],
    (ms) => ({ opacity: ms >= 1 && ms < goneAt ? readOpacity(ms) : 0 }),
  )
  toggle(".taskCard-btn", (ms) => ms < 1 || (!isClaimed && ms >= goneAt))
}

/** 朝前的那一面：正面或背面、按鈕或金幣，收成圓之後才有厚度與側邊 */
const animateFaces = (
  { toggle }: ClaimPlayer,
  plan: ClaimPlan,
  ask: ClaimAsk,
) => {
  const { disc } = plan
  const faces = readClaimFaces(plan, ask)
  /** 已經收成圓、有厚度的期間 */
  const isDisc = (ms: number) => ms > disc.from && ms < disc.to
  /** 這一刻看到的是不是這一面 */
  const isShown = (ms: number, isCoin: boolean, isFront: boolean) =>
    faces[ms].isCoin === isCoin && faces[ms].isFront === isFront

  toggle(".taskCard-ball--front", (ms) => isShown(ms, false, true))
  toggle(".taskCard-ball--back", (ms) => isShown(ms, false, false))
  toggle(".taskCard-face--front", (ms) => isShown(ms, true, true))
  toggle(".taskCard-face--back", (ms) => isShown(ms, true, false))
  toggle(".taskCard-rim", isDisc)
  toggle(".taskCard-edge", (ms) => isDisc(ms) && faces[ms].isSide)
}

/** 影子跟著離地高度：有空殼掉回來就跟空殼，沒有就跟變形的那一顆，金幣飛走就沒有 */
const animateShadow = (
  { play }: ClaimPlayer,
  { y, claimed, leaveAt, goneAt, endAt }: ClaimPlan,
  { isClaimed }: ClaimAsk,
) => {
  const hasShell = !!claimed && claimed.y.length > 1
  const shellAt = hasShell ? claimed.showAt : endAt
  const shellY = hasShell ? claimed.y : y
  const goneFrom = isClaimed && !hasShell ? leaveAt : goneAt
  const readY = readClaimTrack(y)
  const readShellY = readClaimTrack(shellY)
  play(
    ".taskCard-shadow",
    [...getSampleTimes(y, shellY), ...getStepTimes(shellAt, goneFrom)],
    (ms) => {
      const height = -(ms < shellAt ? readY(ms) : readShellY(ms))
      const shown = ms < goneFrom ? Math.max(0, height) : 0
      const far = Math.min(1, shown / SHADOW_FAR_Y)
      return {
        opacity: Math.min(1, shown / SHADOW_FULL_Y) * (1 - 0.45 * far),
        transform: `scale(${1 - 0.3 * far})`,
      }
    },
  )
}

/** 領到了：已領的按鈕打開 → 整張卡變暗 */
const animateClaimed = (
  { play, toggle, gather }: ClaimPlayer,
  claimed: NonNullable<ClaimPlan["claimed"]>,
) => {
  const { showAt, shade } = claimed
  const readY = readClaimTrack(claimed.y)
  const readScaleX = readClaimTrack(claimed.scaleX)
  const readScaleY = readClaimTrack(claimed.scaleY)
  toggle(".taskCard-opened", (ms) => ms >= showAt)
  play(
    ".taskCard-opened",
    getSampleTimes(claimed.y, claimed.scaleX, claimed.scaleY),
    (ms) => {
      const scaleY = readScaleY(ms)
      return {
        transform: `translateY(${getGroundedY(readY(ms), scaleY)}px) scale(${readScaleX(ms)}, ${scaleY})`,
      }
    },
  )
  gather(".taskCard-opened", claimed.gather)

  const readShade = readClaimTrack(shade)
  play(".taskCard-shade", getSampleTimes(shade), (ms) => ({
    opacity: readShade(ms),
  }))
}

/** 沒領到：按鈕開始打開時提示淡入，播完前淡掉 */
const animateToast = ({ play }: ClaimPlayer, { leaveAt, endAt }: ClaimPlan) => {
  const toast: ClaimKey[] = [
    [leaveAt, 0],
    [leaveAt + CLAIM_TOAST_MS, 1],
    [endAt - CLAIM_TOAST_MS, 1],
    [endAt, 0],
  ]
  const read = readClaimTrack(toast)
  play(".claimScreen-toast", getSampleTimes(toast), (ms) => ({
    opacity: read(ms),
  }))
}

/** 照時間表在一支手機上建立所有動畫，每一個都從第 0 毫秒播到全部播完 */
export const buildClaimScene = (options: ClaimSceneOptions) => {
  const { stage, plan, ask, track } = options
  const { claimed, hit, leaveAt, doneAt, endAt } = plan
  const player = createPlayer(options)
  // 上下翻時背面與側邊要換方向，樣式照這個屬性換
  stage.dataset.axis = plan.isVertical ? "x" : "y"
  animateMorph(player, plan, ask)
  animateFaces(player, plan, ask)
  animateShadow(player, plan, ask)
  if (!claimed) return animateToast(player, plan)
  animateClaimed(player, claimed)
  buildUnclaimedScene({ stage, at: leaveAt, endAt, track })
  buildLandingScene({ stage, hit, at: doneAt, endAt, track })
}
