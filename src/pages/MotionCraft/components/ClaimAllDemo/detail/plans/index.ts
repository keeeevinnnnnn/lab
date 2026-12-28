import type { ClaimAllAsk } from "../../constants"
import { buildNowPlan } from "../../plans/now"
import type { ClaimAllPlan } from "../../plans/types"
import { CARRY_LAGS, CARRY_RULE, closeCarry } from "./carry"
import {
  DROP_FAIL,
  DROP_RULE,
  DROP_WAIT,
  failDrop,
  openDrop,
  waitDrop,
} from "./drop"
import { closeLift, LIFT_LAGS, LIFT_RULE } from "./lift"
import {
  closeLight,
  failLight,
  LIGHT_FAIL,
  LIGHT_LAGS,
  LIGHT_READ_MS,
  LIGHT_RULE,
  LIGHT_WAIT,
  openLight,
  waitLight,
} from "./light"
import {
  closePop,
  failPop,
  openPop,
  POP_FAIL,
  POP_LAGS,
  POP_READ_MS,
  POP_RULE,
  POP_WAIT,
  waitPop,
} from "./pop"
import {
  CLAIM_ALL_FAILED_RULE,
  CLAIM_ALL_SHARED_RULE,
  defineClaimAllWay,
} from "./shared"
import {
  failStack,
  openStack,
  STACK_FAIL,
  STACK_LAGS,
  STACK_RULE,
  STACK_WAIT,
  waitStack,
} from "./stack"

/**
 * 按下領取全部到錢進看板的五種做法：
 * stack → 逐關加總
 * carry → 數字搬家
 * pop → 吐出吞進
 * light → 燈光帶路
 * now → 現在這版
 **/
export type ClaimAllWay = "stack" | "carry" | "pop" | "light" | "now"

type ClaimAllWayPlan = {
  /** 這一次的完整時間表 */
  build: (ask: ClaimAllAsk) => ClaimAllPlan
  /** 給開發看的規則：領到、還沒回來、沒領到 */
  rule: string
  wait: string
  fail: string
  /** 每一種新做法都一樣的：領到、沒領到 */
  shared?: { claimed: string; failed: string }
}

/** 每一種新做法都一樣的規則 */
const shared = {
  claimed: CLAIM_ALL_SHARED_RULE,
  failed: CLAIM_ALL_FAILED_RULE,
}

/** 每一種做法的時間表怎麼排 & 給開發看的規則 */
export const CLAIM_ALL_WAY_PLANS: Record<ClaimAllWay, ClaimAllWayPlan> = {
  stack: {
    build: defineClaimAllWay({
      wait: waitStack,
      open: openStack,
      close: closeLift,
      fail: failStack,
      lags: { ...STACK_LAGS, ...LIFT_LAGS },
    }),
    rule: `${STACK_RULE}\n${LIFT_RULE}`,
    wait: STACK_WAIT,
    fail: STACK_FAIL,
    shared,
  },
  carry: {
    build: defineClaimAllWay({
      wait: waitDrop,
      open: openDrop,
      close: closeCarry,
      fail: failDrop,
      lags: { read: 300, confirm: 240, ...CARRY_LAGS },
    }),
    rule: `${DROP_RULE}\n${CARRY_RULE}`,
    wait: DROP_WAIT,
    fail: DROP_FAIL,
    shared,
  },
  pop: {
    build: defineClaimAllWay({
      wait: waitPop,
      open: openPop,
      close: closePop,
      fail: failPop,
      lags: { read: POP_READ_MS, confirm: POP_READ_MS, ...POP_LAGS },
    }),
    rule: POP_RULE,
    wait: POP_WAIT,
    fail: POP_FAIL,
    shared,
  },
  light: {
    build: defineClaimAllWay({
      wait: waitLight,
      open: openLight,
      close: closeLight,
      fail: failLight,
      lags: { read: LIGHT_READ_MS, confirm: LIGHT_READ_MS, ...LIGHT_LAGS },
    }),
    rule: LIGHT_RULE,
    wait: LIGHT_WAIT,
    fail: LIGHT_FAIL,
    shared,
  },
  now: {
    build: buildNowPlan,
    rule: `- 領到才開窗，窗從中間彈出來；金額從 0 往上跑 900，前面快後面慢
- 金額停下來 150 後寫出 YOU HAVE WON!，再過 100 CONFIRM 才彈出來，這時才能按
- 按 CONFIRM 後窗縮小淡掉，看板同一刻開始往上加；任務卡與入口等後端更新回來才換成已領`,
    wait: "- 回來之前畫面完全沒有變化",
    fail: "- 不開窗，只跳提示",
  },
}
