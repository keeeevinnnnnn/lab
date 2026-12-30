import { CLAIM_ALL_WAY_OPTIONS } from "./components/ClaimAllDemo/detail/constants"
import { CLAIM_WAY_OPTIONS } from "./components/ClaimCoinDemo/detail/constants"
import { FEATURED_WAY_OPTIONS } from "./components/ClaimFeaturedDemo/detail/constants"
import { RESULT_WAY_OPTIONS } from "./components/ClaimResultDemo/detail/constants"
import { FLIGHT_WAY_OPTIONS } from "./components/CoinFlightDemo/detail/constants"
import { GAME_WAY_OPTIONS } from "./components/GameListDemo/detail/constants"
import { PICK_WAY_OPTIONS } from "./components/PickCardDemo/detail/constants"
import { SUM_WAY_OPTIONS } from "./components/PickSumDemo/detail/constants"
import { SCENE_WAY_OPTIONS } from "./components/SceneEnterDemo/detail/constants"
import type { ComponentType } from "react"

type MotionCraftDetail = {
  /** 比較幾種做法 */
  count: number
  /** 載入對照頁 */
  load: () => Promise<{ default: ComponentType }>
}

/** 有對照頁的幾件，第一層是卡片在網址上的名字 */
export const MOTION_CRAFT_DETAILS: Record<string, MotionCraftDetail> = {
  sceneEnter: {
    count: SCENE_WAY_OPTIONS.length,
    load: () => import("./components/SceneEnterDemo/detail"),
  },
  claimCoin: {
    count: CLAIM_WAY_OPTIONS.length,
    load: () => import("./components/ClaimCoinDemo/detail"),
  },
  coinFlight: {
    count: FLIGHT_WAY_OPTIONS.length,
    load: () => import("./components/CoinFlightDemo/detail"),
  },
  pickCard: {
    count: PICK_WAY_OPTIONS.length,
    load: () => import("./components/PickCardDemo/detail"),
  },
  pickSum: {
    count: SUM_WAY_OPTIONS.length,
    load: () => import("./components/PickSumDemo/detail"),
  },
  gameList: {
    count: GAME_WAY_OPTIONS.length,
    load: () => import("./components/GameListDemo/detail"),
  },
  claimAll: {
    count: CLAIM_ALL_WAY_OPTIONS.length,
    load: () => import("./components/ClaimAllDemo/detail"),
  },
  claimResult: {
    count: RESULT_WAY_OPTIONS.length,
    load: () => import("./components/ClaimResultDemo/detail"),
  },
  claimFeatured: {
    count: FEATURED_WAY_OPTIONS.length,
    load: () => import("./components/ClaimFeaturedDemo/detail"),
  },
}
