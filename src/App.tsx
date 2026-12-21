import { useRootFontSize } from "@/hooks/useRootFontSize"
import "@/styles/globals.scss"
import NiceModal from "@ebay/nice-modal-react"
import "@fontsource-variable/chiron-goround-tc"
import "@fontsource-variable/inter"
import "@fontsource-variable/manrope"
import { lazy, memo, Suspense } from "react"
import { HashRouter, Route, Routes } from "react-router-dom"

/** 規格書示意頁 */
const DailySpec = lazy(() => import("@/pages/DailySpec"))
/** 動效配方展示頁 */
const MotionCraft = lazy(() => import("@/pages/MotionCraft"))
/** MysteryBox 動效預覽 */
const MysteryBox = lazy(() => import("@/pages/MysteryBox"))
/** 周卡改版待確認事項 */
const WeeklyCardDeposit = lazy(() => import("@/pages/WeeklyCardDeposit"))

/** 應用入口：hash 路由（GitHub Pages 只照實體檔回應），每頁各自懶載入 */
const App = memo(() => {
  // 根 font-size 跟著 viewport 走（首次寫入在 main.tsx，這裡負責 resize / 旋轉後續同步）
  useRootFontSize()

  return (
    <NiceModal.Provider>
      <HashRouter>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<MotionCraft />} />
            <Route path="/mystery-box" element={<MysteryBox />} />
            <Route path="/daily-spec" element={<DailySpec />} />
            <Route
              path="/weekly-card-deposit"
              element={<WeeklyCardDeposit />}
            />
          </Routes>
        </Suspense>
      </HashRouter>
    </NiceModal.Provider>
  )
})

export default App
