import { CLAIM_WAY_OPTIONS } from "./components/ClaimCoinDemo/detail/constants"
import type { ComponentType } from "react"

type MotionCraftDetail = {
  /** 比較幾種做法 */
  count: number
  /** 載入對照頁 */
  load: () => Promise<{ default: ComponentType }>
}

/** 有對照頁的幾件，第一層是卡片在網址上的名字 */
export const MOTION_CRAFT_DETAILS: Record<string, MotionCraftDetail> = {
  claimCoin: {
    count: CLAIM_WAY_OPTIONS.length,
    load: () => import("./components/ClaimCoinDemo/detail"),
  },
}
