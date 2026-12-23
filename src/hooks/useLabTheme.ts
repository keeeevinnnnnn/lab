import { applyLabTheme, type LabTheme, readLabTheme } from "@/utils/labTheme"
import { useMemoizedFn } from "ahooks"
import { useState } from "react"

/** 樣品頁的主題與切換 */
const useLabTheme = () => {
  /** 目前的主題 */
  const [theme, setTheme] = useState<LabTheme>(readLabTheme)

  /** 換成另一個主題 */
  const toggleTheme = useMemoizedFn(() => {
    const next = theme === "dark" ? "light" : "dark"
    applyLabTheme(next)
    setTheme(next)
  })

  return { theme, toggleTheme }
}

export default useLabTheme
