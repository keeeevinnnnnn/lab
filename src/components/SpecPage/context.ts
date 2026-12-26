import type { SpecContextValue } from "./types"
import { createContext, useContext } from "react"

/** 規格內容各處共用的狀態與操作 */
export const SpecContext = createContext<SpecContextValue>({
  sceneKey: null,
  echoKey: null,
  onPick: () => undefined,
  onJump: () => undefined,
  localRefs: new Set(),
  samples: {},
  answers: {},
  onAnswer: () => undefined,
})

/** 取規格內容共用的狀態與操作 */
export const useSpec = () => useContext(SpecContext)
