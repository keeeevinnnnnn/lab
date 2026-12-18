import backArrowImg from "../../images/back-arrow.svg"
import batteryCapImg from "../../images/status-battery-cap.svg"
import signalImg from "../../images/status-signal.svg"
import wifiImg from "../../images/status-wifi.svg"
import topBlob1Img from "../../images/top-blob-1.svg"
import topBlob2Img from "../../images/top-blob-2.svg"
import topBlob3Img from "../../images/top-blob-3.svg"
import { memo } from "react"

/** 頁頭：頂部漸層底 → 狀態列 → 標題列 */
const Header = memo(() => (
  <>
    {/* 頂部漸層底 */}
    <div className="absolute h-[200px] left-0 overflow-clip top-0 w-[390px]">
      <div className="absolute inset-0 bgTop" />
      <div className="absolute inset-[-58.5%_45.38%_26%_-13.33%]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={topBlob1Img}
        />
      </div>
      <div className="absolute inset-[-59%_55.38%_45.5%_-13.59%]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={topBlob2Img}
        />
      </div>
      <div className="absolute inset-[-51.5%_65.9%_67%_-9.23%]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={topBlob3Img}
        />
      </div>
    </div>

    {/* 狀態列：電池 → 訊號 → 時間 */}
    <div className="absolute h-[44px] left-0 top-0 w-[390px]">
      <div className="absolute border border-[#0d2245] border-solid h-[11.333px] opacity-35 right-[16.67px] rounded-[2.667px] top-[17.33px] w-[22px]" />
      <div className="absolute h-[4px] right-[14.34px] top-[21px] w-[1.328px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={batteryCapImg}
        />
      </div>
      <div className="absolute bg-[#0d2245] h-[7.333px] right-[18.67px] rounded-[1.333px] top-[19.33px] w-[18px]" />
      <div className="absolute inset-[39.39%_11.64%_35.61%_84.27%]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={wifiImg}
        />
      </div>
      <div className="absolute inset-[40.15%_17.07%_35.61%_78.4%]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={signalImg}
        />
      </div>
      <div className="absolute h-[21px] left-[21px] top-[7.33px] w-[54px]">
        <p className="f-ping font-semibold -translate-x-1/2 absolute leading-[normal] left-[27px] not-italic text-[15px] text-[#0d2245] text-center top-[calc(50%-3.5px)] tracking-[-0.3px] w-[54px]">
          09:41
        </p>
      </div>
    </div>

    {/* 標題列：返回箭頭 & 頁名 */}
    <div className="absolute flex gap-[55px] h-[42px] items-start left-0 pb-px pl-[12px] pr-[90px] pt-[9px] top-[44px] w-[390px]">
      <div className="block relative shrink-0 size-[24px]">
        <div className="absolute inset-[20.83%_45.83%_20.83%_20.83%]">
          <div className="absolute inset-[0_0_0_-12.5%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src={backArrowImg}
            />
          </div>
        </div>
      </div>
      <p className="f-ping font-medium capitalize leading-[normal] not-italic relative shrink-0 text-[18px] text-[#0d2245] text-center w-[188.795px]">
        MysteryBox
      </p>
    </div>
  </>
))

export default Header
