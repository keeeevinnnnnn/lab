import {
  defineTrackEase,
  readTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import { getClaimAllChars, getClaimAllLanding } from "../../constants"
import type { ClaimAllScene } from "../../plans/types"
import { LIGHT_DIM, lightPanel } from "./light"
import {
  CLAIM_ALL_EASE,
  CLAIM_ALL_SPLIT_RULE,
  CLAIM_ALL_SWAP_RULE,
  CLAIM_ALL_WAIT_FROM_MS,
  pressClaimAll,
  pulseTrack,
  releaseClaimAll,
  repeatTrack,
  shakeClaimAll,
  showClaimAll,
  startTrack,
  swapClaimAllDark,
} from "./shared"
import { formatThousand } from "@/utils/tool"
import { sum } from "lodash"

const { step, out, inOut, quadIn } = TRACK_EASE

/** 等的時候金額輪流跳：一輪多久、下一個字晚多久、上去與落下各多久（ms）、跳多高（px） */
const HOP = { every: 1150, lag: 60, upMs: 126, downMs: 154, y: 5 }
/** 窗的圖全部藏起來：上下各藏多少（px），連邊上 60 的漸層一起在 YOU HAVE WON! 那條線上會合；各多藏 2，不會留下一條細線 */
export const CLAIM_ALL_FOLDED = { top: 499, bottom: 147 }
/** 字掉下來：先往上彈多高（px）、多久到定位、放大又收回多久（ms）、最大多大 */
const FALL = { up: 14, ms: 380, scaleMs: 460, over: 1.17 }
/** 每個字落地：晚多久（ms，一共最多）、多久（ms）、彈多高、越後面的再多彈多少（px） */
const LAND = { lagMax: 16, lagSum: 90, ms: 400, y: 10, more: 26, dip: 4 }
/** 窗往上下展開：晚多久、多久（ms） */
const UNFOLD = { lag: 140, ms: 340 }
/** 入口的燈換成整片壓暗：晚多久、多久（ms） */
const LIGHT_OFF = { lag: 80, ms: 120 }
/** 沒領到：燈多久打開、跳到一半的字多久落回去（ms） */
const RESTORE = { lightMs: 180, digitMs: 120 }

/** 往下掉 */
const FALL_EASE = defineTrackEase(0.5, 0, 0.3, 1)
/** 掉下來時放大 */
const GROW_EASE = defineTrackEase(0.45, 0, 0.4, 1)
/** 展開 */
const UNFOLD_EASE = defineTrackEase(0.25, 0.6, 0.2, 1)

/** 給開發看的規則：開窗那一段 */
export const DROP_RULE = `- 按下去旁邊就暗到 ${LIGHT_DIM.opacity}，只留入口亮著
- 領到的那一刻，入口待領金額的整數位瞬間換成窗裡的大字，接著先往上彈 ${FALL.up}px 再掉進窗裡；小數點後兩位淡掉，₱ 從旁邊長出來
- 起點照現場量：縮到跟入口待領金額的整數位一樣寬，剛好疊在上面
- 每個字落地後再往上彈一下，越後面的彈越高：${LAND.y} ＋ 第幾個字 × ${LAND.more} ÷ 字數（px），₱ 算第 0 個；下一個字晚的時間 = 取小的（${LAND.lagMax}，${LAND.lagSum} ÷ 字數）
- 金額離開入口之後（領到後 ${LIGHT_OFF.lag}），入口那盞燈在 ${LIGHT_OFF.ms} 內換成整片壓暗；旁邊的亮度從頭到尾不變，只有入口暗下去
${CLAIM_ALL_SWAP_RULE}
${CLAIM_ALL_SPLIT_RULE}
- 窗的圖從 YOU HAVE WON! 那條線往上下展開，不是整張放大
- 從上面、下面藏掉多少：外框往下移、內框往上移，圖再往反方向移回來，看起來留在原地。邊緣不是硬切：再往外 60px 從不透明漸變到完全透明，漸層固定貼在外框與內框上，不要每一幀改`

/** 給開發看的規則：還沒回來的時候 */
export const DROP_WAIT = `- 旁邊維持暗的，只有入口亮著
- 待領金額從左到右一個字一個字往上跳 ${HOP.y}px：上去 ${HOP.upMs}（${out.text}）、落下 ${HOP.downMs}（${quadIn.text}）；下一個字晚 ${HOP.lag}，${HOP.every} 一輪
- 跳到一半領到了，就從當下的高度接著往上彈`

/** 給開發看的規則：沒領到 */
export const DROP_FAIL = `- 旁邊的燈在 ${RESTORE.lightMs} 內打開，跳到一半的字在 ${RESTORE.digitMs} 內落回去
- 入口整塊左右晃一下`

/** 按下去之後：旁邊暗掉只留入口亮著，待領金額一個字一個字輪流跳 */
export const waitDrop = (until: number, shares: number[]): ClaimAllScene => ({
  parts: { button: pressClaimAll(), panelLight: lightPanel() },
  digits: Array.from(formatThousand(sum(shares))).map((_, index) => ({
    y: repeatTrack(
      [
        [0, 0],
        [HOP.upMs, -HOP.y, out],
        [HOP.upMs + HOP.downMs, 0, quadIn],
      ],
      {
        from: CLAIM_ALL_WAIT_FROM_MS + HOP.lag * index,
        every: HOP.every,
        until,
      },
    ),
  })),
})

/** 領到 → 待領金額在燈裡掉下來變大，入口暗下去，窗在它身後展開 */
export const openDrop = (
  at: number,
  shares: number[],
  waiting: ClaimAllScene,
): ClaimAllScene => {
  const amount = sum(shares)
  const { x, y, scale } = getClaimAllLanding(amount, "unclaimed")
  const chars = getClaimAllChars(amount)
  const digits = Array.from(formatThousand(amount))
  const lag = Math.min(LAND.lagMax, LAND.lagSum / chars.length)
  const { coming, leaving } = swapClaimAllDark({
    at: at + LIGHT_OFF.lag,
    ms: LIGHT_OFF.ms,
    from: LIGHT_DIM.opacity,
    to: LIGHT_DIM.opacity,
  })
  /** 剛領到時，那個小字跳在多高 */
  const getHop = (index: number) =>
    readTrack(waiting.digits?.[index]?.y ?? [[0, 0]])(at) / scale

  return {
    parts: {
      mask: { opacity: coming },
      panelLight: { opacity: leaving, scale: [[at + LIGHT_OFF.lag, 1]] },
      window: { opacity: showClaimAll(at) },
      amount: {
        opacity: showClaimAll(at),
        x: startTrack(at, [
          [0, x],
          [FALL.ms * 0.2, x * 0.93, out],
          [FALL.ms, 0, FALL_EASE],
        ]),
        y: startTrack(at, [
          [0, y],
          [FALL.ms * 0.2, y - FALL.up, out],
          [FALL.ms, 0, FALL_EASE],
        ]),
        scale: startTrack(at, [
          [0, scale],
          [FALL.scaleMs * 0.2, scale * 1.5, out],
          [FALL.scaleMs * 0.8, FALL.over, GROW_EASE],
          [FALL.scaleMs, 1, inOut],
        ]),
      },
      won: { scale: pulseTrack(at + 360, { to: 1.08, ms: 240 }) },
    },
    cut: {
      top: startTrack(at + UNFOLD.lag, [
        [0, CLAIM_ALL_FOLDED.top],
        [UNFOLD.ms, 0, UNFOLD_EASE],
      ]),
      bottom: startTrack(at + UNFOLD.lag, [
        [0, CLAIM_ALL_FOLDED.bottom],
        [UNFOLD.ms, 0, UNFOLD_EASE],
      ]),
    },
    digits: digits.map((_, index) => ({
      opacity:
        index < digits.length - 3
          ? [
              [0, 1],
              [at, 0, step],
            ]
          : [
              [at, 1],
              [at + 90, 0],
            ],
    })),
    chars: chars.map((_, index) => {
      const hop = index ? getHop(index - 1) : 0
      const bounce = startTrack(at + lag * index, [
        [0, hop],
        [
          LAND.ms * 0.55,
          -LAND.y - (LAND.more * index) / chars.length,
          CLAIM_ALL_EASE.quick,
        ],
        [LAND.ms * 0.82, LAND.dip, quadIn],
        [LAND.ms, 0, out],
      ])
      if (index) return { y: bounce }
      const grow = (from: number): TrackKey[] => [
        [at, from],
        [at + 140, 1, out],
      ]
      return { y: bounce, opacity: grow(0), scale: grow(0.3) }
    }),
  }
}

/** 沒領到 → 燈打開，跳到一半的字落回去，按鈕彈回來，入口晃一下 */
export const failDrop = (at: number, shares: number[]): ClaimAllScene => ({
  parts: {
    button: releaseClaimAll(at),
    panel: { x: shakeClaimAll(at) },
    panelLight: { opacity: [[at + RESTORE.lightMs, 0]] },
  },
  digits: Array.from(formatThousand(sum(shares))).map(() => ({
    y: [[at + RESTORE.digitMs, 0, CLAIM_ALL_EASE.quick]],
  })),
})
