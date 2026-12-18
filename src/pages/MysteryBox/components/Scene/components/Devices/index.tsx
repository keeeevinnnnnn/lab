import box2Img from "../../images/box-2.webp"
import box3Img from "../../images/box-3.webp"
import box4Img from "../../images/box-4.webp"
import device1GlowImg from "../../images/device-1-glow.svg"
import device1ShadowImg from "../../images/device-1-shadow.webp"
import device1Img from "../../images/device-1.webp"
import device2GlowImg from "../../images/device-2-glow.svg"
import device2ShadowImg from "../../images/device-2-shadow.webp"
import device2Img from "../../images/device-2.webp"
import device3ShadowImg from "../../images/device-3-shadow.webp"
import device3Img from "../../images/device-3.webp"
import device4GlowImg from "../../images/device-4-glow.svg"
import device4ShadowImg from "../../images/device-4-shadow.webp"
import device4Img from "../../images/device-4.webp"
import GroundTile from "../GroundTile"
import Pill from "../Pill"
import { memo } from "react"

/** 四台設備，每台：地面方塊 → 機身（倒影 & 本體 & 盒底光）→ 盲盒 → 獎金按鈕；主設備的盲盒在前景層 */
const Devices = memo(() => (
  <>
    {/* 設備 1：主設備 */}
    <GroundTile
      box="h-[207.651px] left-[calc(50%-0.44px)] top-[197.52px] w-[291.117px]"
      size="size-[178.8px]"
    />
    <div data-dev="1" className="dev-body absolute inset-0 pointer-events-none">
      <div className="-translate-x-1/2 absolute flex h-[65.96px] items-center justify-center left-[calc(50%+2.15px)] top-[292px] w-[206.303px]">
        <div className="flex-none skew-x-2">
          <div className="blur-[2px] h-[66px] opacity-40 relative w-[204px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
              src={device1ShadowImg}
            />
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute h-[186px] left-1/2 top-[172px] w-[204px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-contain pointer-events-none size-full"
          src={device1Img}
        />
      </div>
      <div
        data-flare="1"
        className="-translate-x-1/2 absolute h-[21px] left-[calc(50%+27.5px)] top-[223px] w-[73px]"
      >
        <div data-light="boxGlow" className="absolute inset-[-77.62%_-22.33%]">
          <img
            alt=""
            className="block max-w-none size-full"
            src={device1GlowImg}
          />
        </div>
      </div>
    </div>
    <Pill
      dev={1}
      amount="₱50,000"
      position="left-[calc(50%+23px)] top-[calc(50%-59px)]"
    />

    {/* 設備 2：藍色盲盒 */}
    <GroundTile
      box="h-[311.477px] left-[calc(50%-227.66px)] top-[283.17px] w-[436.675px]"
      size="size-[268.2px]"
    />
    <div data-dev="2" className="dev-body absolute inset-0 pointer-events-none">
      <div className="absolute flex h-[50px] items-center justify-center left-[-24px] top-[449px] w-[168px]">
        <div className="-scale-y-100 flex-none rotate-180">
          <div className="blur-[3px] h-[50px] opacity-60 relative w-[168px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
              src={device2ShadowImg}
            />
          </div>
        </div>
      </div>
      <div className="absolute flex h-[155px] items-center justify-center left-[-23px] top-[343px] w-[168px]">
        <div className="-scale-y-100 flex-none rotate-180">
          <div className="h-[155px] relative w-[168px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={device2Img}
            />
          </div>
        </div>
      </div>
      <div
        data-flare="2"
        className="-translate-x-1/2 absolute h-[9px] left-[calc(50%-146.5px)] top-[377px] w-[53px]"
      >
        <div data-light="boxGlow" className="absolute inset-[-181.11%_-30.75%]">
          <img
            alt=""
            className="block max-w-none size-full"
            src={device2GlowImg}
          />
        </div>
      </div>
    </div>
    <div className="absolute flex items-center justify-center left-[-3px] size-[99.04px] top-[304px]">
      <div className="flex-none rotate-[-24.37deg]">
        <div data-box="2" className="box relative size-[74.833px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={box2Img}
          />
        </div>
      </div>
    </div>
    <Pill
      dev={2}
      amount="₱3,000"
      position="left-[calc(50%-87px)] top-[calc(50%+71px)]"
    />

    {/* 設備 3：綠色盲盒 */}
    <GroundTile
      box="h-[207.651px] left-[calc(50%+173.56px)] top-[327px] w-[291.117px]"
      size="size-[178.8px]"
    />
    <div data-dev="3" className="dev-body absolute inset-0 pointer-events-none">
      <div className="absolute flex h-[76.091px] items-center justify-center left-[255px] top-[413.77px] w-[159.395px]">
        <div className="flex-none rotate-[8.48deg]">
          <div className="blur-[3.8px] h-[54.095px] opacity-60 relative w-[153.089px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
              src={device3ShadowImg}
            />
          </div>
        </div>
      </div>
      <div className="absolute flex h-[194.859px] items-center justify-center left-[255px] top-[294px] w-[177.112px]">
        <div className="flex-none rotate-[8.48deg]">
          <div className="h-[174.178px] relative w-[153.089px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={device3Img}
            />
          </div>
        </div>
      </div>
    </div>
    <div
      data-box="3"
      className="box absolute h-[30px] left-[317px] top-[386px] w-[32px]"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          alt=""
          className="absolute h-full left-0 max-w-none top-0 w-[94.74%]"
          src={box3Img}
        />
      </div>
    </div>
    <Pill
      dev={3}
      amount="₱50"
      position="left-[calc(50%+111px)] top-[calc(50%+50px)]"
    />

    {/* 設備 4：紫色盲盒 */}
    <GroundTile
      box="h-[279.228px] left-[calc(50%+23.73px)] top-[477px] w-[391.463px]"
      size="size-[240.431px]"
    />
    <div data-dev="4" className="dev-body absolute inset-0 pointer-events-none">
      <div className="absolute flex h-[82px] items-center justify-center left-[123px] top-[591px] w-[178px]">
        <div className="-scale-y-100 flex-none rotate-180">
          <div className="blur-[3px] h-[82px] opacity-60 relative w-[178px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
              src={device4ShadowImg}
            />
          </div>
        </div>
      </div>
      <div className="absolute flex h-[216px] items-center justify-center left-[110px] top-[460px] w-[196px]">
        <div className="-scale-y-100 flex-none rotate-180">
          <div className="h-[216px] relative w-[196px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={device4Img}
            />
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute flex h-[8px] items-center justify-center left-[calc(50%+11.5px)] top-[556px] w-[37px]">
        <div className="-scale-y-100 flex-none rotate-180">
          <div data-flare="4" className="h-[8px] relative w-[37px]">
            <div
              data-light="boxGlow"
              className="absolute inset-[-203.75%_-44.05%]"
            >
              <img
                alt=""
                className="block max-w-none size-full"
                src={device4GlowImg}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="absolute flex h-[52.593px] items-center justify-center left-[178.87px] top-[517px] w-[55.128px]">
      <div className="flex-none rotate-[-8.3deg]">
        <div data-box="4" className="box h-[46px] relative w-[49px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={box4Img}
          />
        </div>
      </div>
    </div>
    <Pill
      dev={4}
      amount="₱1,000"
      position="left-[calc(50%+13px)] top-[calc(50%+287px)]"
    />
  </>
))

export default Devices
