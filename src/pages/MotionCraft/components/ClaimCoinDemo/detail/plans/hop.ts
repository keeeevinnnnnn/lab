import {
  CLAIM_EASE,
  type ClaimAsk,
  type ClaimKey,
  type ClaimMove,
  cutClaimTrack,
  defineClaimEase,
} from "../tracks"

/** 往上跳 */
const EASE_RISE = defineClaimEase(0.2, 0.7, 0.4, 1)
/** 落下來 */
const EASE_FALL = defineClaimEase(0.6, 0, 0.8, 0.3)
/** 落地壓扁要多久（ms） */
const SQUASH_MS = 60
/** 第一下跳完、壓到最扁的時刻（ms） */
const FIRST_END = 700
/** 還要再跳時，一下跳多高、多久落地（ms） */
const AGAIN = { height: 18, airMs: 240 }
/** 等很久時的輕跳 */
const IDLE = { height: 8, airMs: 300 }
/** 從壓扁的樣子站直要多久（ms） */
const STAND_MS = 120
/** 兩次輕跳中間站多久（ms） */
const REST_MS = 440
/** 落地後先跳幾下，之後才改成輕跳 */
const AGAIN_COUNT = 2
/** 每隔多久輕跳一下（ms）：站著 → 蹲下 → 跳 → 壓扁 */
const IDLE_MS = REST_MS + SQUASH_MS + IDLE.airMs + SQUASH_MS

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const HOP_WAIT = `- 落地後再跳 ${AGAIN_COUNT} 下：每一下高 ${AGAIN.height}、${AGAIN.airMs} 落地、${SQUASH_MS} 壓扁，翻半圈
- 之後每 ${IDLE_MS} 輕跳一下，跳到結果回來為止：${STAND_MS} 站直、站到 ${REST_MS}、${SQUASH_MS} 蹲下、高 ${IDLE.height}、${IDLE.airMs} 落地、${SQUASH_MS} 壓扁，翻半圈
- 領到：站著就馬上蹲下，跳高 ${AGAIN.height} 的那一下，在最高點翻成金幣，落地壓扁就飛走；在空中就在這一下的最高點翻，過了最高點就再跳一下
- 沒領到：站著就馬上打開；在空中就等落地壓扁再打開`

/**
 * 跳一下、翻一圈、落地壓扁。
 * 領到 → 第一次側過來就翻成金幣，落地後從壓扁的樣子彈走。
 * 沒領到 → 從壓扁的樣子直接打開成按鈕。
 * 還沒回 → 再跳兩下，之後一直輕跳到結果回來
 */
export const buildHop = ({ replyMs, isClaimed }: ClaimAsk): ClaimMove => {
  const y: ClaimKey[] = [
    [0, 0],
    [160, 0],
    [400, -44, EASE_RISE],
    [640, 0, EASE_FALL],
  ]
  const angle: ClaimKey[] = [
    [0, 0],
    [160, 0],
    [640, 360],
  ]
  let scaleX: ClaimKey[] = [
    [0, 1],
    [160, 1],
    [400, 1.2],
    [640, 1.02],
    [FIRST_END, 1.2, CLAIM_EASE.press],
  ]
  let scaleY: ClaimKey[] = [
    [0, 1],
    [160, 1],
    [400, 1.2],
    [640, 1.02],
    [FIRST_END, 0.78, CLAIM_EASE.press],
  ]
  let endAt = FIRST_END
  let turned = 360
  let count = 0
  /** 最後一次側過來：要在這之前知道領到了，才翻得成金幣 */
  let edgeAt = 520

  /** 再跳一下，在最高點翻半圈 */
  const hop = ({ height, airMs }: typeof AGAIN) => {
    const half = endAt + airMs / 2
    const land = endAt + airMs
    y.push([endAt, 0], [half, -height, EASE_RISE], [land, 0, EASE_FALL])
    angle.push([endAt, turned], [land, turned + 180])
    scaleX.push(
      [half, 1.1],
      [land, 1.02],
      [land + SQUASH_MS, 1.2, CLAIM_EASE.press],
    )
    scaleY.push(
      [half, 1.1],
      [land, 1.02],
      [land + SQUASH_MS, 0.78, CLAIM_EASE.press],
    )
    edgeAt = half
    turned += 180
    endAt = land + SQUASH_MS
    count += 1
  }

  while (replyMs > edgeAt) {
    if (!isClaimed && replyMs <= endAt) break
    if (count < AGAIN_COUNT || replyMs <= endAt) {
      hop(AGAIN)
      continue
    }
    // 站直休息一下，結果一回來就不等了；還沒站直就從當下的樣子接下去
    const isHeard = replyMs <= endAt + REST_MS
    const restAt = isHeard ? replyMs : endAt + REST_MS
    scaleX.push([endAt + STAND_MS, 1, CLAIM_EASE.press])
    scaleY.push([endAt + STAND_MS, 1, CLAIM_EASE.press])
    scaleX = cutClaimTrack(scaleX, restAt)
    scaleY = cutClaimTrack(scaleY, restAt)
    endAt = restAt
    if (isHeard && !isClaimed) break
    scaleX.push([endAt + SQUASH_MS, 1.1, CLAIM_EASE.press])
    scaleY.push([endAt + SQUASH_MS, 0.88, CLAIM_EASE.press])
    endAt += SQUASH_MS
    hop(isHeard ? AGAIN : IDLE)
  }

  if (isClaimed) {
    scaleX.push([endAt + 70, 0.92, CLAIM_EASE.press], [endAt + 190, 1])
    scaleY.push([endAt + 70, 1.14, CLAIM_EASE.press], [endAt + 190, 1])
  } else {
    scaleX.push([endAt + 280, 1, CLAIM_EASE.open])
    scaleY.push([endAt + 280, 1, CLAIM_EASE.open])
  }

  return {
    gatherMs: 160,
    angle,
    y,
    scaleX,
    scaleY,
    decideAt: isClaimed ? edgeAt : Math.max(replyMs, edgeAt),
    endAt,
    launch: "own",
    coinFrom: "reply",
  }
}
