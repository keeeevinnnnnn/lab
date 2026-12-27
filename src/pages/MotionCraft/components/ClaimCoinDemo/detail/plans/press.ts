import {
  CLAIM_EASE,
  type ClaimAsk,
  type ClaimKey,
  type ClaimMove,
  cutClaimTrack,
  defineClaimEase,
} from "../tracks"

/** 翻面 */
const EASE_FLIP = defineClaimEase(0.3, 0.45, 0.35, 1)
/** 開始翻、開始往下壓（ms） */
const START_AT = 160
/** 壓到最扁（ms） */
const PRESSED_AT = 640
/** 最早放開的時刻（ms） */
const RELEASE_AT = 720
/** 等結果時一下鬆一下緊，一趟多久（ms） */
const BREATHE_MS = 500

/** 等結果時的鬆緊，停在 until 那一刻 */
const breathe = (
  keys: ClaimKey[],
  loose: number,
  tight: number,
  until: number,
): ClaimKey[] => {
  const pressed: ClaimKey[] = [...keys, [RELEASE_AT, tight]]
  for (let at = RELEASE_AT; at < until; at += BREATHE_MS)
    pressed.push(
      [at + BREATHE_MS / 2, loose, CLAIM_EASE.inOut],
      [at + BREATHE_MS, tight, CLAIM_EASE.inOut],
    )
  return cutClaimTrack(pressed, until)
}

/** 像彈簧一樣往下壓住 → 領到就放開彈走，沒領到就鬆開變回按鈕 */
export const buildPress = ({ replyMs, isClaimed }: ClaimAsk): ClaimMove => {
  /** 結果回來的時刻，太早回來就等壓完 */
  const heardAt = Math.max(RELEASE_AT, replyMs)
  /** 翻到金幣時還不知道結果，領到後要再翻一圈才換得成金幣 */
  const needsTurn = isClaimed && replyMs > 420
  const releaseAt = needsTurn ? heardAt + 220 : heardAt

  const angle: ClaimKey[] = [
    [0, 0],
    [START_AT, 0],
    [470, 180, EASE_FLIP],
    [heardAt, 180],
  ]
  const y: ClaimKey[] = [
    [0, 0],
    [START_AT + 15, 0],
    [PRESSED_AT, 6, CLAIM_EASE.cubicOut],
    [releaseAt, 6],
  ]
  const start: ClaimKey[] = [
    [0, 1],
    [START_AT + 15, 1],
  ]
  const wide = breathe(
    [...start, [PRESSED_AT, 1.2, CLAIM_EASE.cubicOut]],
    1.15,
    1.2,
    heardAt,
  )
  const flat = breathe(
    [...start, [PRESSED_AT, 0.76, CLAIM_EASE.cubicOut]],
    0.82,
    0.76,
    heardAt,
  )
  const scaleX: ClaimKey[] = [...wide, [releaseAt, wide[wide.length - 1][1]]]
  const scaleY: ClaimKey[] = [...flat, [releaseAt, flat[flat.length - 1][1]]]

  if (isClaimed)
    return {
      gatherMs: 175,
      angle: needsTurn ? [...angle, [releaseAt, 360, EASE_FLIP]] : angle,
      y: [...y, [releaseAt + 60, -4, CLAIM_EASE.quadOut]],
      scaleX: [...scaleX, [releaseAt + 60, 0.92, CLAIM_EASE.quadOut]],
      scaleY: [...scaleY, [releaseAt + 60, 1.18, CLAIM_EASE.quadOut]],
      decideAt: releaseAt,
      endAt: releaseAt + 60,
    }

  return {
    gatherMs: 175,
    angle: [...angle, [heardAt + 230, 360, CLAIM_EASE.inOut]],
    y: [
      ...y,
      [heardAt + 120, -5, CLAIM_EASE.quadOut],
      [heardAt + 230, 0, CLAIM_EASE.inOut],
    ],
    scaleX: [
      ...scaleX,
      [heardAt + 120, 0.95, CLAIM_EASE.quadOut],
      [heardAt + 230, 1, CLAIM_EASE.inOut],
    ],
    scaleY: [
      ...scaleY,
      [heardAt + 120, 1.08, CLAIM_EASE.quadOut],
      [heardAt + 230, 1, CLAIM_EASE.inOut],
    ],
    decideAt: heardAt,
    endAt: heardAt + 210,
  }
}
