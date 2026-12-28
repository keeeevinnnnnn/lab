import { defineTrackEase, TRACK_EASE } from "../../../../tracks"
import { getClaimAllChars, getClaimAllLanding } from "../../constants"
import type { ClaimAllScene } from "../../plans/types"
import { CLAIM_ALL_FOLDED } from "./drop"
import { LIGHT_DIM } from "./light"
import {
  joinClaimAllScenes,
  landClaimAll,
  settleClaimAll,
  startTrack,
} from "./shared"
import { sum } from "lodash"

const { out, inOut } = TRACK_EASE

/** 窗往中間收：多久、從哪一刻開始淡掉、淡多久（ms） */
const FOLD = { ms: 240, fadeAt: 140, fadeMs: 80 }
/** 金額飛到看板：晚多久、多久（ms）、起飛前原地脹多大、脹多久（ms） */
const FLY = { lag: 60, ms: 370, over: 1.1, growMs: 70 }
/** 飛的途中每個字再往下墜多少、越後面的再多多少（px） */
const SAG = { y: 10, more: 46 }
/** 開燈：按下 CONFIRM 後哪一刻開始、多久（ms）；金額落到看板時剛好全亮 */
const LIGHT_ON = { at: 250, ms: 170 }

/** 按下 CONFIRM 之後各要多久（ms）：錢進看板、可以開下一個窗 */
export const CARRY_LAGS = {
  credit: FLY.lag + FLY.ms,
  next: FLY.lag + FLY.ms + 180,
}

/** 收合 */
const FOLD_EASE = defineTrackEase(0.45, 0, 0.6, 1)
/** 往上飛 */
const RISE_EASE = defineTrackEase(0.45, 0, 0.3, 1)
/** 往右靠過去，比往上慢半拍 */
const SWING_EASE = defineTrackEase(0.7, 0, 0.35, 1)
/** 飛的途中縮小 */
const SHRINK_EASE = defineTrackEase(0.4, 0, 0.6, 1)

/** 給開發看的規則：關窗那一段 */
export const CARRY_RULE = `- 按 CONFIRM 後窗從上下兩邊往中間收，收到剩一條時整塊淡掉，只有金額留在畫面上：原地脹到 ${FLY.over} 倍，再自己飛進看板
- 終點照現場量：縮到跟看板今日已領的整數位一樣寬，剛好疊在上面
- 飛的時候往右比往上慢半拍，走的是一條弧線；每個字途中往下墜的幅度不同，看起來像一串甩過去：${SAG.y} ＋ 第幾個字 × ${SAG.more} ÷ 字數（px），₱ 算第 0 個
- 金額飛的時候後面還是暗的，落到看板時剛好全亮；到位的同一刻換成看板自己的字
- 任務卡與入口在壓暗底下就換成已領，亮起來時已經換好
- 錢進看板之後 180，就可以開下一個窗`

/** 按 CONFIRM → 窗收起來，金額留下，自己飛進看板 */
export const closeCarry = (at: number, shares: number[]): ClaimAllScene => {
  const amount = sum(shares)
  const { x, y, scale } = getClaimAllLanding(amount, "total")
  const chars = getClaimAllChars(amount)
  const flyAt = at + FLY.lag
  const { fadeAt, fadeMs } = FOLD

  return joinClaimAllScenes(
    {
      parts: {
        mask: {
          opacity: [
            [at + LIGHT_ON.at, LIGHT_DIM.opacity],
            [at + LIGHT_ON.at + LIGHT_ON.ms, 0],
          ],
        },
        picture: {
          opacity: [
            [at + fadeAt, 1],
            [at + fadeAt + fadeMs, 0],
          ],
        },
        amount: {
          x: startTrack(flyAt, [
            [FLY.growMs, 0],
            [FLY.ms, x, SWING_EASE],
          ]),
          y: startTrack(flyAt, [
            [FLY.growMs, 0],
            [FLY.ms, y, RISE_EASE],
          ]),
          scale: startTrack(flyAt, [
            [0, 1],
            [FLY.growMs, FLY.over, out],
            [FLY.ms, scale, SHRINK_EASE],
          ]),
        },
      },
      cut: {
        top: startTrack(at, [
          [0, 0],
          [FOLD.ms, CLAIM_ALL_FOLDED.top, FOLD_EASE],
        ]),
        bottom: startTrack(at, [
          [0, 0],
          [FOLD.ms, CLAIM_ALL_FOLDED.bottom, FOLD_EASE],
        ]),
      },
      chars: chars.map((_, index) => ({
        y: startTrack(flyAt + FLY.growMs, [
          [0, 0],
          [
            (FLY.ms - FLY.growMs) * 0.55,
            SAG.y + (SAG.more * index) / chars.length,
            inOut,
          ],
          [FLY.ms - FLY.growMs, 0, inOut],
        ]),
      })),
    },
    settleClaimAll(at + 60),
    landClaimAll(flyAt + FLY.ms, amount),
  )
}
