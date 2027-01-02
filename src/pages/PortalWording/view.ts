import { useSyncExternalStore } from "react"

/** 改完的樣子看哪一種語言，0 是 English；每一節共用，換小節不會跳掉 */
let lang = 0
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** 換一種語言 */
export const setPortalLang = (next: number) => {
  lang = next
  listeners.forEach((listener) => listener())
}

/** 取改完的樣子看哪一種語言 */
export const usePortalLang = () => useSyncExternalStore(subscribe, () => lang)
