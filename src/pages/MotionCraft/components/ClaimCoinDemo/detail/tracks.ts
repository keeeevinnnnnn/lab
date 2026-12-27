import { cubicBezier, interpolate } from "framer-motion"

/** 走到某個點的曲線：進度 0 到 1 → 走了多少，text 是給開發看的寫法 */
export type ClaimEase = ((progress: number) => number) & { text: string }

/** 軌道上的一個點：時刻（ms）、值、走到這個點的曲線，不給就是等速 */
export type ClaimKey = [ms: number, value: number, ease?: ClaimEase]

/** 這一次怎麼回：多久才回（ms）、有沒有領到 */
export type ClaimAsk = { replyMs: number; isClaimed: boolean }

/** 領到後掉回原位的空殼：從哪一刻開始掉、哪一刻落地 */
export type ClaimShell = { from: number; land: number }

/** 一種過渡：從放開手指到金幣離開（或按鈕開始打開） */
export type ClaimMove = {
  /** 兩頭收成圓要多久（ms） */
  gatherMs: number
  /** 翻了幾度 */
  angle: ClaimKey[]
  /** 離原位多遠，往上是負的 */
  y: ClaimKey[]
  scaleX: ClaimKey[]
  scaleY: ClaimKey[]
  /** 看得出結果的時刻 */
  decideAt: number
  /** 領到 → 金幣離開的時刻；沒領到 → 按鈕開始打開的時刻 */
  endAt: number
  /** 上下翻，不給就是左右翻 */
  isVertical?: boolean
  /**
   * 什麼時候翻出金幣，都在側過來、看不到面的那一刻換：
   * early → 還不知道結果就先翻出來
   * reply → 知道領到後，第一次側過來
   * 不給 → 離開前最後一次側過來
   **/
  coinFrom?: "early" | "reply"
  /**
   * 離開的那一下：
   * stretch → 先拉長再回正
   * own → 軌道裡已經寫了
   * 不給 → 直接回正
   **/
  launch?: "stretch" | "own"
  /** 領到後有空殼掉回原位 */
  shell?: ClaimShell
}

/** 用四個控制點定一條曲線 */
export const defineClaimEase = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): ClaimEase =>
  Object.assign(cubicBezier(x1, y1, x2, y2), {
    text: `cubic-bezier(${[x1, y1, x2, y2].join(", ")})`,
  })

/** 用公式定一條曲線，text 是畫出來一樣的控制點 */
export const defineClaimFormula = (
  run: (progress: number) => number,
  text: string,
): ClaimEase => Object.assign(run, { text })

/** 曲線 */
export const CLAIM_EASE = {
  /** 先快後慢 */
  quadOut: defineClaimFormula(
    (p) => 1 - (1 - p) ** 2,
    "cubic-bezier(0.333, 0.667, 0.667, 1)",
  ),
  /** 越來越快，往下掉用 */
  quadIn: defineClaimFormula(
    (p) => p * p,
    "cubic-bezier(0.333, 0, 0.667, 0.333)",
  ),
  /** 一開始就很快，往下壓用 */
  cubicOut: defineClaimFormula(
    (p) => 1 - (1 - p) ** 3,
    "cubic-bezier(0.333, 1, 0.667, 1)",
  ),
  /** 上下浮 */
  sine: defineClaimFormula(
    (p) => 0.5 - 0.5 * Math.cos(Math.PI * p),
    "cubic-bezier(0.37, 0, 0.63, 1)",
  ),
  /** 兩頭慢中間快 */
  inOut: defineClaimEase(0.42, 0, 0.58, 1),
  /** 兩頭收合 */
  gather: defineClaimEase(0.5, 0, 0.8, 0.7),
  /** 兩頭打開 */
  open: defineClaimEase(0.22, 1, 0.36, 1),
  /** 壓扁 */
  press: defineClaimEase(0.3, 0, 0.4, 1),
} satisfies Record<string, ClaimEase>

/** 等結果時翻多快（度 / ms） */
const WAIT_SPEED = 0.3
/** 從原本的轉速慢到等待的轉速要多久（ms） */
const BRAKE_MS = 260
/** 等結果時往上或往下浮一次要多久（ms） */
const BOB_MS = 700

/** 停在最高點等結果時怎麼動，給開發看的規則 */
export const getClaimHoverWait = (reach: number) =>
  `- 停在最高點：先用 ${BRAKE_MS} 放慢，之後等速翻，一圈 ${360 / WAIT_SPEED}
- 同時上下各浮 ${reach}，往上或往下一次 ${BOB_MS}`

/** 軌道 → 給時刻就回傳那一刻的值 */
export const readClaimTrack = (keys: ClaimKey[]) =>
  interpolate(
    keys.map(([ms]) => ms),
    keys.map(([, value]) => value),
    { ease: keys.slice(1).map(([, , ease]) => ease ?? ((p: number) => p)) },
  )

/** 軌道停在某一刻：後面的點拿掉，走到一半的那一段只留走過的部分 */
export const cutClaimTrack = (keys: ClaimKey[], ms: number): ClaimKey[] => {
  const index = keys.findIndex(([at]) => at >= ms)
  if (index < 0) return [...keys, [ms, keys[keys.length - 1][1]]]
  if (index === 0) return keys
  const [from] = keys[index - 1]
  const [to, , ease] = keys[index]
  const done = (ms - from) / (to - from)
  const value = readClaimTrack(keys)(ms)
  const reached = ease?.(done) ?? 0
  // 等速、剛好停在點上、或才剛起步：不用切曲線
  if (!ease || done === 1 || reached < 0.001)
    return [...keys.slice(0, index), [ms, value, ease]]
  const cut = defineClaimFormula(
    (p) => ease(p * done) / reached,
    `${ease.text} 只走前 ${Math.round(done * 100)}%`,
  )
  return [...keys.slice(0, index), [ms, value, cut]]
}

/** 轉速從 from 變到 to 的曲線 */
const changeSpeed = (from: number, to: number) => {
  const start = (from * 2) / (from + to)
  return defineClaimFormula(
    (p) => start * p + (1 - start) * p * p,
    `cubic-bezier(0.333, ${+(start / 3).toFixed(3)}, 0.667, ${+((1 + start) / 3).toFixed(3)})`,
  )
}

/** 下一次側過來的角度：看不到面，換成金幣不會被看見 */
const getNextEdge = (angle: number) => Math.ceil((angle - 90) / 180) * 180 + 90

type SpinOptions = {
  /** 開始翻的時刻（ms） */
  startAt: number
  /** 翻幾度 */
  turn: number
  /** 翻多久（ms） */
  turnMs: number
}

/** 越翻越慢 → 回傳軌道、最後一次側過來的時刻、那一刻的轉速 */
export const buildClaimSpin = ({ startAt, turn, turnMs }: SpinOptions) => {
  const left = Math.sqrt(90 / turn)
  const keys: ClaimKey[] = [
    [0, 0],
    [startAt, 0],
    [startAt + turnMs, turn, CLAIM_EASE.quadOut],
  ]
  return {
    keys,
    edgeAt: startAt + turnMs * (1 - left),
    edgeSpeed: (turn * 2 * left) / turnMs,
  }
}

/** 最後一次側過來時還不知道結果 → 放慢，慢慢翻到結果回來為止 */
export const waitClaimSpin = (
  { keys, edgeAt, edgeSpeed }: ReturnType<typeof buildClaimSpin>,
  replyMs: number,
) => {
  const cut = cutClaimTrack(keys, edgeAt)
  const slowAt = edgeAt + BRAKE_MS
  const slowAngle =
    cut[cut.length - 1][1] + ((edgeSpeed + WAIT_SPEED) / 2) * BRAKE_MS
  const heardAt = Math.max(replyMs, slowAt)
  const angle = slowAngle + WAIT_SPEED * (heardAt - slowAt)
  const waiting: ClaimKey[] = [
    ...cut,
    [slowAt, slowAngle, changeSpeed(edgeSpeed, WAIT_SPEED)],
    [heardAt, angle],
  ]
  return { keys: waiting, heardAt, angle, nextEdge: getNextEdge(angle) }
}

/** 等到結果後再轉快 → 回傳多久會到下一次側過來，與那一段的曲線 */
export const speedUpClaimSpin = (degrees: number, toSpeed: number) => ({
  ms: Math.max(16, degrees / ((WAIT_SPEED + toSpeed) / 2)),
  ease: changeSpeed(WAIT_SPEED, toSpeed),
})

/** 停在最高點等結果：以 middle 為中心上下浮，浮到 until 那一刻 */
export const bobClaimTrack = (
  y: ClaimKey[],
  { middle, reach, until }: { middle: number; reach: number; until: number },
): ClaimKey[] => {
  const topAt = y[y.length - 1][0]
  if (until <= topAt) return cutClaimTrack(y, until)
  const count = Math.ceil((until - topAt) / BOB_MS)
  const bobs = Array.from({ length: count }, (_, index): ClaimKey => [
    topAt + BOB_MS * (index + 1),
    middle + reach * (index % 2 ? 1 : -1),
    CLAIM_EASE.sine,
  ])
  return cutClaimTrack([...y, ...bobs], until)
}
