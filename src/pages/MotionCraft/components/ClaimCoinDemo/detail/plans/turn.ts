import {
  CLAIM_EASE,
  type ClaimAsk,
  type ClaimKey,
  type ClaimMove,
  defineClaimEase,
  defineClaimFormula,
} from "../tracks"

/** 往上彈 */
const EASE_UP = defineClaimEase(0.2, 0.7, 0.3, 1)
/** 彈過頭後落回一點 */
const EASE_SETTLE = defineClaimEase(0.4, 0, 0.4, 1)
/** 側面很快帶過，金幣那一面慢慢轉正 */
const EASE_FLIP = defineClaimEase(0.3, 0.45, 0.35, 1)
/** 從等待的轉速慢到停 */
const EASE_STOP = defineClaimEase(0.35, 0.25, 0.35, 1)
/** 越轉越快 */
const EASE_WHIRL = defineClaimFormula(
  (p) => 0.45 * p + 0.55 * p * p,
  "cubic-bezier(0.333, 0.15, 0.667, 0.483)",
)

/** 彈起來停在半空的高度 */
const HOVER_Y = -9
/** 停在半空時的大小 */
const HOVER_SIZE = 1.12
/** 金幣等結果時：先用多久轉四分之一圈，之後一圈多久（ms） */
const SPIN = { startMs: 450, roundMs: 900 }
/** 知道結果後轉到最近的正面：每一度多久、最少多久（ms） */
const STOP = { degreeMs: 1.5, minMs: 90 }
/** 沒領到時金幣翻回圓要多久（ms） */
const BACK_MS = 240
/** 越轉越快的那一種：等結果時每半圈多久、沒領到時慢下來要多久（ms） */
const WHIRL = { halfMs: 200, backMs: 260 }

/** 現在這版與放慢版，結果還沒回來時怎麼做，給開發看的規則 */
export const CURRENT_WAIT = `- 翻成金幣後先用 ${SPIN.startMs} 轉四分之一圈，之後等速，一圈 ${SPIN.roundMs}
- 結果回來：轉到最近的正面，每四分之一圈 ${STOP.degreeMs * 90}、最少 ${STOP.minMs}
- 領到：往下壓一下就飛走
- 沒領到：翻回圓、落回原位（${BACK_MS}），快翻完時打開`

/** 越轉越快的那一種，結果還沒回來時怎麼做，給開發看的規則 */
export const WHIRL_WAIT = `- 每 ${WHIRL.halfMs} 多翻半圈，等速，翻到結果回來為止
- 領到：這半圈翻完就甩出去；過了側面才回來的，再多翻半圈
- 沒領到：這半圈翻完，用 ${WHIRL.backMs} 慢下來落回原位，快到時打開`

/** 圓從原位彈起來，停在半空 */
const buildRise = (from: number, peakAt: number, to: number) => {
  const y: ClaimKey[] = [
    [0, 0],
    [from, 0],
    [peakAt, -10.8, EASE_UP],
    [to, HOVER_Y, EASE_SETTLE],
  ]
  const size: ClaimKey[] = [
    [0, 1],
    [from, 1],
    [peakAt, 1.22, EASE_UP],
    [to, HOVER_SIZE, EASE_SETTLE],
  ]
  return { y, size }
}

/** 還沒回就一直轉 → 結果回來時轉到哪、要停在哪一面、停下來多久 */
const getSpinStop = (waitedMs: number) => {
  const from =
    waitedMs < SPIN.startMs
      ? 180 + 90 * (waitedMs / SPIN.startMs) ** 2
      : 270 + ((waitedMs - SPIN.startMs) / SPIN.roundMs) * 360
  const front = from - (from % 180)
  const to = waitedMs < 225 ? front : front + 180
  const ms = Math.max(STOP.minMs, Math.abs(to - from) * STOP.degreeMs)
  return { from, to, ms }
}

/** 第 30 張現在的樣子：彈起來翻成金幣，停一下、往下壓再走。speed 是整段放慢的倍數 */
export const buildCurrent =
  (speed: number) =>
  ({ replyMs, isClaimed }: ClaimAsk): ClaimMove => {
    const flipAt = 160 * speed
    const coinAt = 450 * speed
    const { y, size } = buildRise(flipAt, flipAt + 179.8 * speed, coinAt)
    const angle: ClaimKey[] = [
      [0, 0],
      [flipAt, 0],
      [coinAt, 180, EASE_FLIP],
    ]
    let stayUntil = coinAt + 70 * speed

    if (replyMs > coinAt) {
      const waited = replyMs - coinAt
      const { from, to, ms } = getSpinStop(waited)
      if (waited > SPIN.startMs) {
        angle.push(
          [coinAt + SPIN.startMs, 270, CLAIM_EASE.quadIn],
          [replyMs, from],
        )
      } else {
        angle.push([replyMs, from, CLAIM_EASE.quadIn])
      }
      stayUntil = replyMs + ms
      angle.push([stayUntil, to, EASE_STOP])
    }

    const turned = angle[angle.length - 1][1]
    const base: Pick<ClaimMove, "gatherMs" | "decideAt" | "coinFrom"> = {
      gatherMs: 175 * speed,
      decideAt: stayUntil,
      coinFrom: "early",
    }

    if (isClaimed) {
      const leaveAt = stayUntil + 95 * speed
      return {
        ...base,
        angle,
        y: [
          ...y,
          [stayUntil, HOVER_Y],
          [leaveAt, HOVER_Y + 8, CLAIM_EASE.press],
        ],
        scaleX: [
          ...size,
          [stayUntil, HOVER_SIZE],
          [leaveAt, 1.22, CLAIM_EASE.press],
        ],
        scaleY: [
          ...size,
          [stayUntil, HOVER_SIZE],
          [leaveAt, 0.98, CLAIM_EASE.press],
        ],
        endAt: leaveAt,
      }
    }

    const backAt = stayUntil + BACK_MS
    const backSize: ClaimKey[] = [
      ...size,
      [stayUntil, HOVER_SIZE],
      [backAt, 1, CLAIM_EASE.inOut],
    ]
    return {
      ...base,
      angle: [
        ...angle,
        [stayUntil, turned],
        [backAt, turned + 180, CLAIM_EASE.inOut],
      ],
      y: [...y, [stayUntil, HOVER_Y], [backAt, 0, CLAIM_EASE.inOut]],
      scaleX: backSize,
      scaleY: backSize,
      endAt: stayUntil + 215,
    }
  }

/** 停在半空越轉越快，知道領到了就甩出去；沒領到就停下來落回原位 */
export const buildWhirl = ({ replyMs, isClaimed }: ClaimAsk): ClaimMove => {
  const { y, size } = buildRise(160, 340, 450)
  const angle: ClaimKey[] = [
    [0, 0],
    [160, 0],
    [720, 540, EASE_WHIRL],
  ]
  let endAt = 720
  let turned = 540
  // 一次多半圈；領到要在側過來之前就知道，不然看得到換面
  while (
    endAt < replyMs ||
    (endAt > 720 && isClaimed && endAt - WHIRL.halfMs / 2 < replyMs)
  )
    angle.push([(endAt += WHIRL.halfMs), (turned += 180)])

  const waitY: ClaimKey[] = [...y, [endAt, HOVER_Y]]
  const waitSize: ClaimKey[] = [...size, [endAt, HOVER_SIZE]]
  if (isClaimed)
    return {
      gatherMs: 175,
      angle,
      y: waitY,
      scaleX: waitSize,
      scaleY: waitSize,
      decideAt: endAt - 60,
      endAt,
    }

  const backAt = endAt + WHIRL.backMs
  const backSize: ClaimKey[] = [...waitSize, [backAt, 1, CLAIM_EASE.inOut]]
  return {
    gatherMs: 175,
    angle: [...angle, [backAt, turned + 180, EASE_STOP]],
    y: [...waitY, [backAt, 0, CLAIM_EASE.inOut]],
    scaleX: backSize,
    scaleY: backSize,
    decideAt: endAt,
    endAt: endAt + 240,
  }
}
