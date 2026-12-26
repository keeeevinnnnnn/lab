import {
  applySpecTheme,
  clearSpecTheme,
  readSpecLang,
  readSpecTheme,
  saveSpecLang,
  startSpecSimplified,
} from "./constants"
import type { SpecLang, SpecTheme } from "./types"
import { useMemoizedFn } from "ahooks"
import { useEffect, useLayoutEffect, useState } from "react"

/** 規格書的深淺與繁簡：記住上次選的，離開規格書就還原。用在每一種規格書外殼 */
const useSpecPrefs = () => {
  /** 目前的主題 */
  const [theme, setTheme] = useState<SpecTheme>(readSpecTheme)
  /** 目前的文字是繁體還是簡體 */
  const [lang, setLang] = useState<SpecLang>(readSpecLang)

  // 主題掛到 html，離開規格書就拿掉
  useLayoutEffect(() => {
    applySpecTheme(theme)
    return clearSpecTheme
  }, [theme])

  // 選了簡體 → 載入轉換字典 → 畫面上的字換成簡體；換回繁體或離開就還原
  useEffect(() => {
    saveSpecLang(lang)
    if (lang !== "cn") return
    let stop: (() => void) | undefined
    let isCancelled = false
    import("opencc-js/t2cn").then(({ Converter }) => {
      if (isCancelled) return
      stop = startSpecSimplified(Converter({ from: "tw", to: "cn" }))
    })
    return () => {
      isCancelled = true
      stop?.()
    }
  }, [lang])

  /** 繁體與簡體互換 */
  const handleToggleLang = useMemoizedFn(() =>
    setLang((prev) => (prev === "cn" ? "tw" : "cn")),
  )

  /** 換成另一個主題 */
  const handleToggleTheme = useMemoizedFn(() =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark")),
  )

  return {
    theme,
    lang,
    onToggleTheme: handleToggleTheme,
    onToggleLang: handleToggleLang,
  }
}

export default useSpecPrefs
