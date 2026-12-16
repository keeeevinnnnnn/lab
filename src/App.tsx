import { useRootFontSize } from "@/hooks/useRootFontSize"
import MotionCraft from "@/pages/MotionCraft"
import "@/styles/globals.scss"
import NiceModal from "@ebay/nice-modal-react"
import "@fontsource-variable/inter"
import { memo } from "react"

/** 應用入口：只有動效配方展示頁一頁，不掛路由 */
const App = memo(() => {
  // 根 font-size 跟著 viewport 走（首次寫入在 main.tsx，這裡負責 resize / 旋轉後續同步）
  useRootFontSize()

  return (
    <NiceModal.Provider>
      <MotionCraft />
    </NiceModal.Provider>
  )
})

export default App
