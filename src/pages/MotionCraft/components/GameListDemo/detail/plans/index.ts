import type { GameAsk } from "../../constants"
import { buildNowPlan } from "../../plans/now"
import type { GamePlan } from "../../plans/types"
import { buildFilm, FILM_RULE } from "./film"
import { buildFlip, FLIP_RULE } from "./flip"
import { buildLand, LAND_RULE } from "./land"
import { GAME_WAIT_RULE } from "./shared"
import { buildUnfold, UNFOLD_RULE } from "./unfold"

/**
 * 做法：
 * film → 格子不動，封面和數字往上捲一格換成新的
 * land → 新的一張一張落在舊的上面，前三名的徽章用蓋的
 * flip → 先在牌背亮出比例，再翻開
 * unfold → 比例先釘上去，封面再從徽章那個角展開
 * now → 現在這版
 **/
export type GameWay = "film" | "land" | "flip" | "unfold" | "now"

/** 每一種做法怎麼排時間表、給開發看的規則：怎麼動、還沒拿到時怎麼做 */
export const GAME_WAY_PLANS: Record<
  GameWay,
  { build: (ask: GameAsk) => GamePlan; rule: string; wait: string }
> = {
  film: { build: buildFilm, rule: FILM_RULE, wait: GAME_WAIT_RULE },
  land: { build: buildLand, rule: LAND_RULE, wait: GAME_WAIT_RULE },
  flip: { build: buildFlip, rule: FLIP_RULE, wait: GAME_WAIT_RULE },
  unfold: { build: buildUnfold, rule: UNFOLD_RULE, wait: GAME_WAIT_RULE },
  now: {
    build: buildNowPlan,
    rule: `- 每往右或往下一格晚 60，封面落定 250 後徽章從 1.6 倍彈著蓋上去
- 進頁面與換分類都一樣，整批重新來一次`,
    wait: `- 點分類之後上一類一直留著，沒有任何提示，拿到了才整批換掉
- 封面圖晚到：那一格先空著，圖到了直接冒出來
- 失敗當成沒有遊戲`,
  },
}
