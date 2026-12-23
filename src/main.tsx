import App from "./App.tsx"
import { applyLabTheme, readLabTheme } from "@/utils/labTheme"
import { applyRootFontSize } from "@/utils/rwd"
import { createRoot } from "react-dom/client"

// 全站 rem 佈局的基準，必須在第一次 render 前就定好，否則首幀會用瀏覽器預設 16px 排版
applyRootFontSize(window.innerWidth)
// 樣品頁上次選的主題，第一次 render 前就套上，選淺色的人進站才不會先閃一下深色
applyLabTheme(readLabTheme())

createRoot(document.getElementById("root")!).render(<App />)
