import {
  bobClaimTrack,
  buildClaimSpin,
  CLAIM_EASE,
  type ClaimAsk,
  type ClaimKey,
  type ClaimMove,
  cutClaimTrack,
  defineClaimEase,
  getClaimHoverWait,
  waitClaimSpin,
} from "../tracks"
import { clamp } from "lodash"

/** 一種拋法的數值 */
export type TossShape = {
  /** 兩頭收成圓要多久（ms） */
  gatherMs: number
  /** 往上多久（ms） */
  upMs: number
  /** 拋多高 */
  height: number
  /** 最高點放到多大 */
  size: number
  /** 翻幾度 */
  turn: number
  /** 翻多久（ms） */
  turnMs: number
  /** 到最高點後停多久才離開（ms） */
  hangMs: number
  /** 停著的時候再往上飄多少 */
  drift: number
  /** 沒領到時掉回原位要多久（ms） */
  fallMs: number
  /** 等結果時上下浮多少 */
  bob: number
  /** 上下翻，不給就是左右翻 */
  isVertical?: boolean
}

/** 拋得很高時的上升：一開始就很快 */
const EASE_HIGH_RISE = defineClaimEase(0.16, 0.8, 0.3, 1)
/** 知道結果後轉到正面 */
const EASE_FACE = defineClaimEase(0.3, 0.3, 0.35, 1)

/** 知道領到後翻到下一個正面：每一度多久、最少與最多多久、到了再停多久（ms） */
const FACE = { degreeMs: 1.5, minMs: 180, maxMs: 300, stayMs: 40 }

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const getTossWait = ({ bob, fallMs }: TossShape) =>
  `${getClaimHoverWait(bob)}
- 領到：翻到下一個正面，每一度 ${FACE.degreeMs}、最少 ${FACE.minMs}、最多 ${FACE.maxMs}，再停 ${FACE.stayMs} 就飛走
- 沒領到：掉回原位（${fallMs}），打開`

/** 起跳前壓扁 → 起跳拉長 → 最高點放到最大 */
const buildSize = (
  startAt: number,
  topAt: number,
  size: number,
  squash: number,
  stretch: number,
): ClaimKey[] => [
  [0, 1],
  [startAt - 40, 1],
  [startAt, squash, CLAIM_EASE.inOut],
  [startAt + 90, stretch, CLAIM_EASE.quadOut],
  [topAt, size, CLAIM_EASE.quadOut],
]

/**
 * 往上拋。
 * 領到 → 在最高點翻出金幣，直接飛走。
 * 沒領到 → 掉回原位，打開成按鈕。
 * 還沒回 → 在最高點慢慢翻、上下浮
 */
export const buildToss =
  (shape: TossShape) =>
  ({ replyMs, isClaimed }: ClaimAsk): ClaimMove => {
    const { gatherMs, upMs, height, size, turn, turnMs, isVertical } = shape
    const startAt = gatherMs - 5
    const topAt = startAt + upMs
    const spin = buildClaimSpin({ startAt, turn, turnMs })
    const isLate = replyMs > spin.edgeAt
    let angle = spin.keys
    let y: ClaimKey[] = [
      [0, 0],
      [startAt, 0],
      [topAt, -height, height > 55 ? EASE_HIGH_RISE : CLAIM_EASE.quadOut],
    ]
    let scaleX = buildSize(startAt, topAt, size, 1.12, 1.02)
    let scaleY = buildSize(startAt, topAt, size, 0.88, 1.12)
    /** 停在最高點到哪一刻 */
    let stayUntil = topAt + shape.hangMs
    let decideAt = spin.edgeAt

    if (isLate) {
      const wait = waitClaimSpin(spin, replyMs)
      angle = wait.keys
      stayUntil = wait.heardAt
      decideAt = wait.heardAt
      if (isClaimed) {
        const front = wait.nextEdge + 90
        const ms = clamp(
          (front - wait.angle) * FACE.degreeMs,
          FACE.minMs,
          FACE.maxMs,
        )
        angle = [...angle, [wait.heardAt + ms, front, EASE_FACE]]
        stayUntil += ms + FACE.stayMs
      }
      y = bobClaimTrack(y, {
        middle: -height - shape.drift / 2,
        reach: shape.bob,
        until: stayUntil,
      })
      scaleX = [...scaleX, [stayUntil, size]]
      scaleY = [...scaleY, [stayUntil, size]]
    } else if (isClaimed) {
      y = [...y, [stayUntil, -height - shape.drift, CLAIM_EASE.inOut]]
      scaleX = [...scaleX, [stayUntil, size + 0.02]]
      scaleY = [...scaleY, [stayUntil, size + 0.02]]
    } else {
      stayUntil = Math.max(topAt, startAt + turnMs * 0.86)
      y = [...y, [stayUntil, -height]]
      scaleX = [...scaleX, [stayUntil, size]]
      scaleY = [...scaleY, [stayUntil, size]]
    }

    if (isClaimed)
      return {
        gatherMs,
        angle,
        y,
        scaleX,
        scaleY,
        decideAt,
        endAt: stayUntil,
        launch: "stretch",
        isVertical,
      }

    const falling = cutClaimTrack(angle, stayUntil)
    const from = falling[falling.length - 1][1]
    const landAt = stayUntil + shape.fallMs
    const front = isLate ? Math.ceil((from + 60) / 180) * 180 : turn + 180
    return {
      gatherMs,
      angle: [...falling, [landAt, front, CLAIM_EASE.inOut]],
      y: [...y, [landAt, 0, CLAIM_EASE.quadIn]],
      scaleX: [
        ...scaleX,
        [landAt, 1, CLAIM_EASE.quadIn],
        [landAt + 50, 1.16, CLAIM_EASE.quadOut],
        [landAt + 290, 1, CLAIM_EASE.open],
      ],
      scaleY: [
        ...scaleY,
        [landAt, 1, CLAIM_EASE.quadIn],
        [landAt + 50, 0.84, CLAIM_EASE.quadOut],
        [landAt + 290, 1, CLAIM_EASE.open],
      ],
      decideAt: stayUntil,
      endAt: landAt + 40,
      isVertical,
    }
  }
