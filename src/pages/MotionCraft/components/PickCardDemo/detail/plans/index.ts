import type { PickAsk } from "../../constants"
import { buildNowPlan } from "../../plans/now"
import type { PickPlan } from "../../plans/types"
import { ANSWER_WAIT, buildAnswer } from "./answer"
import { buildDuel, DUEL_WAIT } from "./duel"
import { buildFocus, FOCUS_WAIT } from "./focus"
import { buildRival, RIVAL_WAIT } from "./rival"
import { PICK_SHARED_RULE, PICK_STAND_RULE } from "./shared"
import { buildSlam, SLAM_WAIT } from "./slam"

/**
 * 按下 CONFIRM 之後的六種做法：
 * slam → 拿起拍下
 * rival → 先翻對手
 * answer → 贏才拍下
 * duel → 兩牌較勁
 * focus → 推近揭曉
 * now → 現在這版
 **/
export type PickWay = "slam" | "rival" | "answer" | "duel" | "focus" | "now"

/** 現在這版等結果的規則 */
const NOW_WAIT = `- 一輪 500，每 100 換一個角度：-2.5、2.5、-1.5、1.5、0 度，同時脹到 1.05 倍，一直重複到結果回來
- 贏或輸：結果回來後 33 開始翻，不管搖到哪
- 沒領到：結果一回來就關窗，窗關掉的途中牌還在搖
- 底框留在桌上，不跟著牌翻`

/** 比大小照同一種的那幾種，一樣的規則 */
const STAND_SHARED = `${PICK_STAND_RULE}\n${PICK_SHARED_RULE}`

/** 每一種做法的時間表怎麼排 & 結果還沒回來時怎麼做 & 跟別種一樣的規則 */
export const PICK_WAY_PLANS: Record<
  PickWay,
  { build: (ask: PickAsk) => PickPlan; wait: string; shared?: string }
> = {
  slam: { build: buildSlam, wait: SLAM_WAIT, shared: STAND_SHARED },
  rival: { build: buildRival, wait: RIVAL_WAIT, shared: STAND_SHARED },
  answer: { build: buildAnswer, wait: ANSWER_WAIT, shared: STAND_SHARED },
  duel: { build: buildDuel, wait: DUEL_WAIT, shared: PICK_SHARED_RULE },
  focus: { build: buildFocus, wait: FOCUS_WAIT, shared: STAND_SHARED },
  now: { build: buildNowPlan, wait: NOW_WAIT },
}
