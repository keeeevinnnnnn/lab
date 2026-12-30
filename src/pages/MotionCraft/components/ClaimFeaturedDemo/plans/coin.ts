import { RESULT_COIN_SPOT } from "../../ClaimResultDemo/constants"
import {
  COIN_WAY as RESULT_COIN_WAY,
  EDGE_MS,
  readCoin,
  REST_Y,
  TOSS,
} from "../../ClaimResultDemo/plans/coin"
import { RESULT_CURVE, toResultScene } from "../../ClaimResultDemo/plans/scenes"
import { dropToast } from "../../ClaimResultDemo/plans/shared"
import type { ResultFrame } from "../../ClaimResultDemo/plans/types"
import { DIM_PAGE, dropInPig, leapInPig, PIG_MS, PIG_SPOT } from "./shared"
import type { FeaturedWayPlan } from "./types"

const { settle, sway } = RESULT_CURVE

/** 坐著時領到：先蹲多久才跳（ms） */
const CROUCH_MS = 50
/** 半空中接上時，往下掉最少要多快（px / ms²），太慢會像浮著 */
const PULL_MIN = 0.0012
/** 路上再翻幾個半圈：半空中接上、坐著起跳 */
const TURNS = { carry: 1.2, leap: 2.2 }
/** 沒領到：多久跳提示（ms） */
const TOAST_MS = 60
/** 沒領到的時刻：在第一次的最高點接上、坐著時接上 */
const [TOP_FAIL, SIT_FAIL] = [TOSS.topMs, TOSS.landMs].map(
  RESULT_COIN_WAY.getFailTiming,
)

/** 第一次拋起的半空中接上：照當下的速度繼續飛，剛好在第一關那一刻掉進小豬 */
const carryToPig = (heardAt: number) => {
  const { y, scale, flip } = readCoin(heardAt)
  /** 當下的速度（px / ms），往上是負的 */
  const speed = y - readCoin(heardAt - 1).y
  const far = PIG_SPOT.y - y
  const pull = Math.max(PULL_MIN, (2 * (far - speed * PIG_MS)) / PIG_MS ** 2)
  /** 照這個速度往上，剛好準時掉進小豬 */
  const lift = (pull * PIG_MS) / 2 - far / PIG_MS
  return dropInPig({
    fromMs: 0,
    from: { x: RESULT_COIN_SPOT.x, flip },
    top: { ms: lift / pull, y: y - lift ** 2 / (2 * pull), scale },
    turns: TURNS.carry,
  })
}

/** 收成金幣：等的時候與沒領到都跟單張領取同一份時間表；領到就跳進小豬，當第一關那一枚 */
export const COIN_WAY: FeaturedWayPlan = {
  isCarried: true,
  getGoAt: (replyMs, isClaimed) =>
    isClaimed && replyMs <= TOSS.topMs
      ? Math.max(replyMs, EDGE_MS)
      : RESULT_COIN_WAY.getGoAt(replyMs),
  wait: RESULT_COIN_WAY.wait,
  open: (heardAt) => {
    const { y, flip, isAtTop, isInAir } = readCoin(heardAt)
    const from = { x: RESULT_COIN_SPOT.x, flip }
    /** 在半空就不用蹲 */
    const upAt = isAtTop || isInAir ? 0 : CROUCH_MS
    const crouch: ResultFrame[] = [
      [upAt, { y: REST_Y + 3, scaleX: 1.16, scaleY: 0.78 }, settle],
      [upAt + 70, { scaleX: 1, scaleY: 1 }, settle],
    ]
    const leap = leapInPig({
      fromMs: upAt,
      from,
      y: upAt ? REST_Y + 3 : y,
      turns: TURNS.leap,
    })
    return toResultScene(DIM_PAGE, {
      coin: isAtTop ? carryToPig(heardAt) : [...(upAt ? crouch : []), ...leap],
      shade: [[upAt + 90, { opacity: 0, scale: 0.5 }]],
      card: upAt
        ? [
            [upAt, { y: 2 }, settle],
            [upAt + 170, { y: 0 }, sway],
          ]
        : [[80, { y: 0 }, sway]],
    })
  },
  fail: (heardAt) => ({
    ...RESULT_COIN_WAY.fail(heardAt),
    ...toResultScene(dropToast(TOAST_MS)),
  }),
  getFailTiming: (heardAt) => ({
    ...RESULT_COIN_WAY.getFailTiming(heardAt),
    toastMs: TOAST_MS,
  }),
  rules: {
    wait: RESULT_COIN_WAY.rules.wait,
    open: `- 接上的那一刻同時打開一鍵領取的窗，窗的時間表不改；金幣在窗打開後 ${PIG_MS} 掉進小豬，就是第一關那一枚
- 窗原本從等級牌掉下來的第一枚不畫，換成這一枚；第二關起照原本的
- 第一次拋起還在往上時回來（按下去後 ${EDGE_MS}～${TOSS.topMs}）：不停、不落回按鈕，照當下的速度繼續飛，直接掉進小豬。比 ${EDGE_MS} 早回來的等到 ${EDGE_MS}，那時圓才換成金幣
- 坐在按鈕的位置時回來：蹲 ${CROUCH_MS} 再跳起來，掉進小豬。最高點留在等級牌的下面，不要跳到牌後面，會被擋住
- 正在小跳的半空就不用蹲，從當下的高度接著往上`,
    fail: `- 金幣掉回按鈕的位置，途中側過來那一刻換回圓，落地正面朝前，再往兩頭打開成按鈕
- 在第一次的最高點接上，${TOP_FAIL.readyMs} 可以再按；其餘都是原地矮跳一下，${SIT_FAIL.readyMs} 可以再按
- 接著原本的按鈕自己左右搖兩下（${SIT_FAIL.doneMs - SIT_FAIL.readyMs}），搖的時候按下去就直接開始下一次
- 提示 ${TOAST_MS} 就跳，跟金幣往回翻同時，不等按鈕打開；畫面全程不壓暗，卡片不晃`,
  },
}
