import Backdrop from "./components/Backdrop"
import Devices from "./components/Devices"
import Foreground from "./components/Foreground"
import Ground from "./components/Ground"
import GroundTile from "./components/GroundTile"
import Header from "./components/Header"
import "./scene.css"
import { forwardRef, memo } from "react"

/**
 * MysteryBox 活動頁畫面（390 × 844）。
 * 版面是設計稿圖層匯出的 Tailwind class，只有這個資料夾用 Tailwind。
 * 動畫靠 data-light / data-box / data-flare / data-dev 與幾個 class 找元素，改結構時要留著。
 */
const Scene = memo(
  forwardRef<HTMLDivElement>((_, ref) => (
    <div
      ref={ref}
      className="mbScene bg-[#edeef0] relative w-[390px] h-[844px] overflow-clip"
    >
      <Header />

      {/* 活動區：背景 → 地面 → 底部兩塊空地面 → 四台設備 → 前景 */}
      <div className="absolute bg-gradient-to-b from-[#119ffd] h-[758px] left-0 overflow-clip to-[20.515%] to-white top-[86px] w-[390px]">
        <Backdrop />
        <Ground />
        <GroundTile
          box="h-[207.651px] left-[calc(50%+232.56px)] top-[691px] w-[291.117px]"
          size="size-[178.8px]"
        />
        <GroundTile
          box="h-[311.477px] left-[calc(50%-227.66px)] top-[638px] w-[436.675px]"
          size="size-[268.2px]"
        />
        <Devices />
        <Foreground />
      </div>
    </div>
  )),
)

export default Scene
