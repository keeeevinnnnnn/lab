import {
  defineTrackEase,
  moveTrack,
  swayTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import { PICK_DEPTH } from "../../animations"
import type { PickAsk } from "../../constants"
import {
  createOtherPick,
  findPickSeenAt,
  getPickEndAt,
  PICK_CLOSE_MS,
  PICK_OTHER_SHADE,
} from "../../plans/common"
import type { PickCardMotion, PickPlan } from "../../plans/types"
import { PICK_SUM_LAG_MS } from "../../playSum"
import { mapValues } from "lodash"

const { out, inOut, quadOut, quadIn } = TRACK_EASE

/** 翻牌用的曲線 */
export const PICK_EASE = {
  /** 翻面：起步與收尾都放慢，中間最快 */
  flip: defineTrackEase(0.45, 0, 0.3, 1),
  /** 往上提：很快離開桌面，到頂慢慢停 */
  rise: defineTrackEase(0.2, 0.8, 0.2, 1),
  /** 往下拍：越來越快 */
  fall: defineTrackEase(0.6, 0, 0.9, 0.4),
  /** 往前站：衝過頭一點再回來 */
  stand: defineTrackEase(0.3, 1.7, 0.5, 1),
}

/** CONFIRM 按下去：縮到多小、多久、變暗多久（ms） */
const CONFIRM_PRESS = { scale: 0.95, ms: 70, offMs: 110 }
/** 結果出現後多久，CONFIRM 彈回來、可以再按（ms） */
const CONFIRM_BACK_LAG_MS = 330
/** CONFIRM 彈回來要多久（ms） */
const CONFIRM_ON_MS = 180
/** CONFIRM 彈回來之後一直脹縮：脹到多大、半輪多久（ms） */
const CONFIRM_PULSE = { scale: 1.08, halfMs: 800 }
/** 比大小：大的站到前面，小的退後，多久（ms） */
const STAND = {
  bigger: { scale: 1.07, y: -5 },
  smaller: { scale: 0.92, y: 3 },
  ms: 180,
}
/** 輸的那張變多暗；對手的牌面本來就是灰的，自己那張要更深才看得出輸 */
export const PICK_LOSER_SHADE = { mine: 0.65, other: 0.5 }
/** 開始比大小之後，隔多久出現結果（ms） */
const RESULT_LAG_MS = 190
/** 等太久：多久還沒回來就補一行字、淡入淡出多久（ms） */
const LATE = { at: 2500, ms: 200, offMs: 120 }
/** 沒領到：最快什麼時候開始收、回原位後關窗、提示比關窗晚多久（ms） */
const FAIL = { at: 200, closeLag: 200, toastLag: 170 }
/** 對手先翻開：什麼時候、翻過頭幾度、多久到（ms）、多久轉回來（ms）、彈多高 */
const RIVAL = { at: 90, over: 186, ms: 340, backMs: 100, lift: 0.6 }

/** 對手先翻開時牌怎麼抽，給開發看的規則 */
export const PICK_RIVAL_RULE = `- 對手那張一律先翻，跟結果無關。點數前端先抽好，只抽中間的 6～10：太小讓人覺得穩贏，輸了像被坑；抽到最大或最小，自己那張就配不出來`

/** 比大小怎麼動，給開發看的規則 */
export const PICK_STAND_RULE = `- 兩張都翻開後才比大小，用 ${STAND.ms}：大的放大到 ${STAND.bigger.scale}、往上 ${-STAND.bigger.y}px，小的縮到 ${STAND.smaller.scale}、往下 ${STAND.smaller.y}px、變暗`

/** 輸贏與金額怎麼做，拿起拍下另有一套，給開發看的規則 */
export const PICK_RESULT_RULE = `- 看輸贏決定誰大誰小，不看是誰的牌
- 輸的那張變暗：自己的蓋 ${PICK_LOSER_SHADE.mine} 的黑、對手的蓋 ${PICK_LOSER_SHADE.other}。對手的牌面本來就是灰的，蓋一樣深會變成輸的比贏的亮
- 贏了：下面的總額跑完，上面的獎金才一次換成總額，不要兩個數字一起跑。金額跑完的亮光、星火、冰屑照正式專案現在的`

/** 每一種都一樣的規則，給開發看 */
export const PICK_SHARED_RULE = `- 翻面的透視距離 ${PICK_DEPTH}px（寬 390 時）；底框跟牌是同一張，一起提起來、一起翻
- 影子是 rgb(20 0 0 / 70%)、模糊 9px，離桌越高越清楚，牌翻到側面時只剩三成寬
- 牌底下各墊一塊深色的牌位，翻到側面時才不會露出底圖上的圖案
- 自己選右邊那張時：左右位移與歪的方向都相反，翻的方向不變
- CONFIRM 按下去 ${CONFIRM_PRESS.ms} 縮到 ${CONFIRM_PRESS.scale}，蓋一層 rgb(24 0 0 / 62%)；結果的字站穩才彈回來，之後一直在 1～${CONFIRM_PULSE.scale} 倍之間脹縮，半輪 ${CONFIRM_PULSE.halfMs}。彈回來之前再按沒有反應，不然連按會把結果關掉
- 等超過 ${LATE.at} 還沒回來：在兩張牌下面補一行「Opening your card...」，結果回來就收掉
- 沒領到：最快 ${FAIL.at} 開始收，兩張回到原位；${FAIL.closeLag} 後關窗，用 ${PICK_CLOSE_MS} 縮到一半大、淡掉，後面的黑幕一起淡掉；提示再晚 ${FAIL.toastLag} 淡入，寫「Claim failed, please try again」
- 贏的點數不要用 A：有人當它是 1`

/** 牌從桌面往上一彈再落回來 */
export const getPickHopKeys = (
  at: number,
  height: number,
  ms: number,
): TrackKey[] => [
  [at, 0],
  [at + ms * 0.45, height, quadOut],
  [at + ms, 0, quadIn],
]

/** 對手那張不等結果，先翻開 */
export const openPickRival = () =>
  createOtherPick({
    angle: [
      [RIVAL.at, 0],
      [RIVAL.at + RIVAL.ms, RIVAL.over, PICK_EASE.flip],
      [RIVAL.at + RIVAL.ms + RIVAL.backMs, 180, out],
    ],
    lift: getPickHopKeys(RIVAL.at, RIVAL.lift, RIVAL.ms),
    shade: [
      [RIVAL.at, PICK_OTHER_SHADE],
      [RIVAL.at + RIVAL.ms / 2, 0, out],
    ],
  })

/** 什麼時候輪到結果：贏輸至少等到某一刻，沒領到就儘快收 */
export const getPickGoAt = ({ replyMs, result }: PickAsk, minMs: number) =>
  Math.max(replyMs, result === "failed" ? FAIL.at : minMs)

/** 沒領到：從當下的樣子回到原位 */
export const returnPick = (
  motion: PickCardMotion,
  at: number,
  ms: number,
): PickCardMotion =>
  mapValues(motion, (keys) => moveTrack(keys, at, ms, keys[0][1], inOut))

/** 比大小：大的往前站、亮起來，小的往後退、變暗 */
export const standPicks = (
  { mine, other }: Pick<PickPlan, "mine" | "other">,
  at: number,
  isWin: boolean,
) => {
  /** 一張牌往前站，或往後退 */
  const stand = (
    motion: PickCardMotion,
    isBigger: boolean,
    loserShade: number,
  ): PickCardMotion => {
    const { scale, y } = isBigger ? STAND.bigger : STAND.smaller
    return {
      ...motion,
      scale: moveTrack(motion.scale, at, STAND.ms, scale, PICK_EASE.stand),
      y: moveTrack(motion.y, at, STAND.ms, y),
      shade: moveTrack(motion.shade, at, STAND.ms, isBigger ? 0 : loserShade),
    }
  }
  return {
    mine: stand(mine, isWin, PICK_LOSER_SHADE.mine),
    other: stand(other, !isWin, PICK_LOSER_SHADE.other),
  }
}

type FinishOptions = Pick<PickPlan, "mine" | "other"> &
  Partial<
    Pick<PickPlan, "zoom" | "dark" | "shake" | "finish" | "isOtherBright">
  > & {
    /** 開始比大小，或沒領到開始收的時刻（ms） */
    openAt: number
    /** 開始比大小之後，隔多久出現結果（ms） */
    resultLag?: number
  }

/** 補上每一種都一樣的：CONFIRM 鎖住 → 等太久補一行字 → 結果；沒寫到的就是不動 */
export const finishPickPlan = (
  ask: PickAsk,
  {
    openAt,
    resultLag = RESULT_LAG_MS,
    finish = "stamp",
    ...plan
  }: FinishOptions,
): PickPlan => {
  const { result } = ask
  const isFailed = result === "failed"
  const resultAt = openAt + (isFailed ? FAIL.closeLag : resultLag)
  const isSum = !isFailed && finish === "sum"
  const confirmAt =
    resultAt + (isSum ? PICK_SUM_LAG_MS[result] : CONFIRM_BACK_LAG_MS)
  // 首頁播的那種：CONFIRM 脹縮剛好走完一輪才算播完，接著一直脹縮才不會跳
  const endAt = isSum
    ? confirmAt + CONFIRM_ON_MS + CONFIRM_PULSE.halfMs * 2
    : getPickEndAt(resultAt, ask)
  /** 脹縮的時候，中間多大、往兩邊各走多少 */
  const pulseReach = (CONFIRM_PULSE.scale - 1) / 2
  const pressed: TrackKey[] = [
    [0, 1],
    [CONFIRM_PRESS.ms, CONFIRM_PRESS.scale, out],
  ]
  const locked: TrackKey[] = [
    [0, 0],
    [CONFIRM_PRESS.offMs, 1, out],
  ]
  return {
    zoom: [[0, 1]],
    dark: [[0, 0]],
    shake: [[0, 0]],
    ...plan,
    late: moveTrack(
      [
        [LATE.at, 0],
        [LATE.at + LATE.ms, 1, out],
      ],
      ask.replyMs,
      LATE.offMs,
      0,
    ),
    confirmScale: isFailed
      ? pressed
      : swayTrack(
          moveTrack(pressed, confirmAt, CONFIRM_ON_MS, 1, PICK_EASE.stand),
          {
            middle: 1 + pulseReach,
            reach: pulseReach,
            halfMs: CONFIRM_PULSE.halfMs,
            until: endAt,
          },
        ),
    confirmOff: isFailed
      ? locked
      : moveTrack(locked, confirmAt, CONFIRM_ON_MS, 0),
    finish,
    seenAt: findPickSeenAt(plan),
    resultAt,
    confirmAt,
    toastAt: resultAt + FAIL.toastLag,
    endAt,
  }
}
