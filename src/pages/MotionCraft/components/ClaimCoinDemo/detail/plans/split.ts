import {
  bobClaimTrack,
  buildClaimSpin,
  CLAIM_EASE,
  type ClaimAsk,
  type ClaimKey,
  type ClaimMove,
  cutClaimTrack,
  getClaimHoverWait,
  readClaimTrack,
  speedUpClaimSpin,
  waitClaimSpin,
} from "../tracks"

/** 按鈕收成圓後開始往上拋（ms） */
const START_AT = 170
/** 到最高點（ms） */
const TOP_AT = 540
/** 拋多高 */
const HEIGHT = 48
/** 最高點放到多大 */
const SIZE = 1.22
/** 空殼或整顆掉回原位要多久（ms） */
const FALL_MS = 235
/** 分開後金幣在上面停多久（ms） */
const STAY_MS = 272
/** 分開後金幣轉到正面要多久（ms） */
const FACE_MS = 192
/** 停著的時候再往上飄多少 */
const DRIFT = 8
/** 等結果時上下浮多少 */
const BOB = 3

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const SPLIT_WAIT = `${getClaimHoverWait(BOB)}
- 領到：轉快，到下一次側過來就分開
- 沒領到：整顆掉回原位（${FALL_MS}），途中側過來那一刻換回圓，落地打開；落地時要正對著人，而且至少再轉 90 度，才一定會側過來`

/**
 * 往上拋，第一次側過來就換成金幣，在最高點分開。
 * 領到 → 金幣留在上面，空殼掉回原位變成已領，金幣再飛走。
 * 沒領到 → 整顆掉回原位，途中側過來那一刻換回圓，落地打開成按鈕
 */
export const buildSplit = ({ replyMs, isClaimed }: ClaimAsk): ClaimMove => {
  const spin = buildClaimSpin({ startAt: START_AT, turn: 540, turnMs: 470 })
  const isLate = replyMs > spin.edgeAt
  let y: ClaimKey[] = [
    [0, 0],
    [START_AT, 0],
    [TOP_AT, -HEIGHT, CLAIM_EASE.quadOut],
  ]
  let scaleX: ClaimKey[] = [
    [0, 1],
    [START_AT - 40, 1],
    [START_AT, 1.12, CLAIM_EASE.inOut],
    [START_AT + 90, 1.02, CLAIM_EASE.quadOut],
    [TOP_AT, SIZE, CLAIM_EASE.quadOut],
  ]
  let scaleY: ClaimKey[] = [
    [0, 1],
    [START_AT - 40, 1],
    [START_AT, 0.88, CLAIM_EASE.inOut],
    [START_AT + 90, 1.12, CLAIM_EASE.quadOut],
    [TOP_AT, SIZE, CLAIM_EASE.quadOut],
  ]
  let angle = cutClaimTrack(spin.keys, spin.edgeAt)
  let splitAt = spin.edgeAt
  let edge = angle[angle.length - 1][1]

  // 還不知道結果 → 在最高點慢慢翻、上下浮；領到了就轉快一點，到下一次側過來才分開
  if (isLate) {
    const wait = waitClaimSpin(spin, replyMs)
    angle = wait.keys
    splitAt = wait.heardAt
    edge = wait.angle
    if (isClaimed) {
      const { ms, ease } = speedUpClaimSpin(
        wait.nextEdge - edge,
        spin.edgeSpeed,
      )
      splitAt += ms
      edge = wait.nextEdge
      angle = [...angle, [splitAt, edge, ease]]
    }
    y = bobClaimTrack(y, { middle: -HEIGHT - 2, reach: BOB, until: splitAt })
    scaleX = [...scaleX, [splitAt, SIZE]]
    scaleY = [...scaleY, [splitAt, SIZE]]
  }

  const landAt = splitAt + FALL_MS

  if (isClaimed) {
    const leaveAt = splitAt + STAY_MS
    const drift = isLate ? CLAIM_EASE.inOut : CLAIM_EASE.sine
    return {
      gatherMs: START_AT + 5,
      angle: [...angle, [splitAt + FACE_MS, edge + 90, CLAIM_EASE.quadOut]],
      y: [...y, [leaveAt, readClaimTrack(y)(splitAt) - DRIFT, drift]],
      scaleX: [...scaleX, [leaveAt, SIZE]],
      scaleY: [...scaleY, [leaveAt, SIZE]],
      decideAt: splitAt,
      endAt: leaveAt,
      coinFrom: "early",
      launch: "stretch",
      shell: { from: splitAt, land: landAt },
    }
  }

  // 落地時正對著人；至少再轉 90 度，途中才一定會側過來換回圓
  const front = isLate ? Math.ceil((edge + 90) / 180) * 180 : edge + 90
  return {
    gatherMs: START_AT + 5,
    angle: [
      ...angle,
      [landAt, front, isLate ? CLAIM_EASE.inOut : CLAIM_EASE.quadOut],
    ],
    y: [...cutClaimTrack(y, splitAt), [landAt, 0, CLAIM_EASE.quadIn]],
    scaleX: [
      ...cutClaimTrack(scaleX, splitAt),
      [landAt, 1, CLAIM_EASE.quadIn],
      [landAt + 45, 1.14, CLAIM_EASE.quadOut],
      [landAt + 285, 1, CLAIM_EASE.open],
    ],
    scaleY: [
      ...cutClaimTrack(scaleY, splitAt),
      [landAt, 1, CLAIM_EASE.quadIn],
      [landAt + 45, 0.86, CLAIM_EASE.quadOut],
      [landAt + 285, 1, CLAIM_EASE.open],
    ],
    decideAt: splitAt,
    endAt: landAt + 40,
    coinFrom: "early",
  }
}
