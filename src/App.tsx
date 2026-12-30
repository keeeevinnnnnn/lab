import { useRootFontSize } from "@/hooks/useRootFontSize"
import "@/styles/globals.scss"
import NiceModal from "@ebay/nice-modal-react"
import "@fontsource-variable/chiron-goround-tc"
import "@fontsource-variable/inter"
import "@fontsource-variable/manrope"
import { lazy, memo, Suspense, type ComponentType } from "react"
import { HashRouter, Route, Routes } from "react-router-dom"

/** 指紋／面容快捷登錄規格書 */
const BiometricLogin = lazy(() => import("@/pages/BiometricLogin"))
/** 規格書示意頁 */
const DailySpec = lazy(() => import("@/pages/DailySpec"))
/** 動效配方展示頁 */
const MotionCraft = lazy(() => import("@/pages/MotionCraft"))
/** 動效樣品的單件頁 */
const MotionCraftCard = lazy(
  () => import("@/pages/MotionCraft/components/CardPage"),
)
/** 動效樣品的對照頁：同一件的幾種做法一起比 */
const MotionCraftDetail = lazy(
  () => import("@/pages/MotionCraft/components/DetailPage"),
)
/** MysteryBox 動效預覽 */
const MysteryBox = lazy(() => import("@/pages/MysteryBox"))
/** 代理後台語言切換與英文用字規格書 */
const PortalWording = lazy(() => import("@/pages/PortalWording"))
/** 周卡改版待確認事項 */
const WeeklyCardDeposit = lazy(() => import("@/pages/WeeklyCardDeposit"))
/** 周卡活動 v3 規格書 */
const WeeklyPass = lazy(() => import("@/pages/WeeklyPass"))

/** 只放在本機、不進倉庫的頁面：資料夾在才找得到 */
const localPages = import.meta.glob<{ default: ComponentType }>(
  "./pages/IgamingReport/index.tsx",
)
/** 菲律賓 iGaming 行業報告的載入函數，線上沒有這個資料夾時是 undefined */
const loadIgamingReport = localPages["./pages/IgamingReport/index.tsx"]
/** 菲律賓 iGaming 行業報告，只在本機有 */
const IgamingReport = loadIgamingReport ? lazy(loadIgamingReport) : null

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
            <Route path="/card/:name" element={<MotionCraftCard />} />
            <Route path="/card/:name/detail" element={<MotionCraftDetail />} />
            <Route path="/mystery-box" element={<MysteryBox />} />
            <Route path="/daily-spec" element={<DailySpec />} />
            <Route
              path="/weekly-card-deposit"
              element={<WeeklyCardDeposit />}
            />
            <Route path="/weekly-pass" element={<WeeklyPass />} />
            <Route path="/biometric-login" element={<BiometricLogin />} />
            <Route path="/agent-portal-wording" element={<PortalWording />} />
            {IgamingReport && (
              <Route
                path="/igaming-report/:page?"
                element={<IgamingReport />}
              />
            )}
          </Routes>
        </Suspense>
      </HashRouter>
    </NiceModal.Provider>
  )
})

export default App
