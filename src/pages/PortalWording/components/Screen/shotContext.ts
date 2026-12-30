import type { PortalWord } from "../../types"
import { createContext, useContext } from "react"

type ShotContextValue = {
  /** 這一塊要改的字 */
  words: PortalWord[]
  /** 正在講第幾個字，從 0 起算 */
  focus: number | null
  /** 畫的是改版後那一張 */
  isAfter: boolean
}

/** 目前畫的是哪一塊、哪一個版本 */
export const ShotContext = createContext<ShotContextValue>({
  words: [],
  focus: null,
  isAfter: false,
})

/** 取目前畫的是哪一塊、哪一個版本 */
export const useShot = () => useContext(ShotContext)
