import { maskStyle } from "../../constants"
import beamImg from "../../images/beam.webp"
import boltAImg from "../../images/bolt-a.webp"
import boltBImg from "../../images/bolt-b.webp"
import boltCImg from "../../images/bolt-c.webp"
import cyanMaskImg from "../../images/cyan-mask.webp"
import haloRingImg from "../../images/halo-ring.svg"
import haloImg from "../../images/halo.webp"
import horizonGlowImg from "../../images/horizon-glow.svg"
import skyGlowMaskImg from "../../images/sky-glow-mask.svg"
import skyGlowImg from "../../images/sky-glow.webp"
import skylineImg from "../../images/skyline.webp"
import titleBoxImg from "../../images/title-box.webp"
import titleMaskImg from "../../images/title-mask.svg"
import titleTextureImg from "../../images/title-texture.webp"
import titleImg from "../../images/title.svg"
import { memo } from "react"

/** 天空疊光：同一張圖疊兩層 */
const SkyGlow = memo(() => (
  <div className="-translate-x-1/2 absolute flex h-[222.2px] items-center justify-center left-[calc(50%-33.3px)] top-[-81px] w-[497.4px]">
    <div className="flex-none rotate-90">
      <div
        className="h-[497.4px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[497.4px_222.2px] relative w-[222.2px]"
        style={maskStyle(skyGlowMaskImg)}
      >
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={skyGlowImg}
        />
      </div>
    </div>
  </div>
))

/** 背景：天際線 → 標題 → 閃電 → 光束 → 光暈 → 斜光 → 地平線輝光 */
const Backdrop = memo(() => (
  <>
    {/* 紫藍霓虹天際線 */}
    <div className="-translate-x-1/2 absolute h-[717px] left-1/2 top-[-183px] w-[404px]">
      <img
        alt=""
        className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
        src={skylineImg}
      />
    </div>
    <SkyGlow />
    <SkyGlow />

    {/* 標題：字 & 質感 & 中間小盲盒 */}
    <div className="title-wrap absolute inset-0 pointer-events-none">
      <div className="-translate-x-1/2 absolute h-[88.5px] left-[calc(50%-1px)] top-[24px] w-[226px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={titleImg}
        />
      </div>
      <div
        className="-translate-x-1/2 absolute h-[209px] left-[calc(50%-19.5px)] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[20px_111px] mask-size-[226px_91.5px] mix-blend-overlay top-[-87px] w-[229px]"
        style={maskStyle(titleMaskImg)}
      >
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={titleTextureImg}
        />
      </div>
      <div className="-translate-x-1/2 absolute h-[25px] left-[calc(50%+1px)] top-[77px] w-[22px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
          src={titleBoxImg}
        />
      </div>
    </div>

    {/* 標題閃電 */}
    <div className="-translate-x-1/2 absolute flex h-[46px] items-center justify-center left-[calc(50%-44.5px)] mix-blend-screen top-[24px] w-[129px]">
      <div className="-scale-y-100 flex-none rotate-180">
        <div data-light="bolt" className="h-[46px] relative w-[129px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={boltAImg}
          />
        </div>
      </div>
    </div>
    <div className="-translate-x-1/2 absolute flex h-[31.608px] items-center justify-center left-[calc(50%-43.43px)] mix-blend-screen top-[56px] w-[53.142px]">
      <div className="-scale-y-100 flex-none rotate-[-17.08deg]">
        <div data-light="bolt" className="h-[17.653px] relative w-[50.17px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={boltAImg}
          />
        </div>
      </div>
    </div>
    <div className="-translate-x-1/2 absolute h-[77.461px] left-[calc(50%+33.84px)] mix-blend-color-dodge top-[27px] w-[95.687px]">
      <div data-light="bolt" className="absolute inset-0">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={boltBImg}
        />
      </div>
    </div>
    <div className="-translate-x-1/2 absolute flex h-[50.171px] items-center justify-center left-[calc(50%-49.88px)] mix-blend-color-dodge top-[77px] w-[62.248px]">
      <div className="-scale-y-100 flex-none rotate-180">
        <div data-light="bolt" className="h-[50.171px] relative w-[62.248px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={boltBImg}
          />
        </div>
      </div>
    </div>
    <div className="-translate-x-1/2 absolute h-[54.679px] left-[calc(50%+86.3px)] mix-blend-lighten top-[25.39px] w-[68.348px]">
      <div data-light="bolt" className="absolute inset-0">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={boltCImg}
        />
      </div>
    </div>

    {/* 左右舞台光束 */}
    <div className="-translate-x-1/2 absolute flex h-[231.595px] items-center justify-center left-[calc(50%-138.63px)] mix-blend-plus-lighter top-[15.88px] w-[206.731px]">
      <div className="flex-none rotate-[38.23deg]">
        <div
          data-light="beam"
          className="h-[230.677px] opacity-71 relative w-[81.44px]"
        >
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={beamImg}
          />
        </div>
      </div>
    </div>
    <div className="-translate-x-1/2 absolute flex h-[231.595px] items-center justify-center left-[calc(50%+139.37px)] mix-blend-plus-lighter top-[15.88px] w-[206.731px]">
      <div className="-scale-y-100 flex-none rotate-[141.77deg]">
        <div
          data-light="beam"
          className="h-[230.677px] opacity-71 relative w-[81.44px]"
        >
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={beamImg}
          />
        </div>
      </div>
    </div>

    {/* 主設備背後的光暈 */}
    <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[112px] left-[calc(50%+0.5px)] overflow-clip top-[calc(50%-208px)] w-[375px]">
      <div data-light="halo" className="absolute inset-0">
        <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[284.2px] left-[calc(50%+0.4px)] top-[calc(50%+86.9px)] w-[289.8px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={haloImg}
          />
        </div>
        <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[137px] left-[calc(50%+0.5px)] top-[calc(50%+77.5px)] w-[296px]">
          <div className="absolute inset-[-30.15%_-13.95%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src={haloRingImg}
            />
          </div>
        </div>
      </div>
    </div>

    {/* 左上青色斜光 */}
    <div className="absolute h-[265.577px] left-[-127.27px] overflow-clip top-[-112.35px] w-[230.761px]">
      <div className="absolute flex h-[463.726px] items-center justify-center left-[-91.47px] mix-blend-screen top-[-99.07px] w-[413.7px]">
        <div className="-scale-y-100 flex-none rotate-[127.69deg]">
          <div
            data-light="cyan"
            className="bg-[#05d9fe] h-[173.755px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[93.806px_105.149px] mask-size-[226.088px_253.427px] opacity-50 relative w-[451.763px]"
            style={maskStyle(cyanMaskImg)}
          />
        </div>
      </div>
    </div>

    {/* 地平線藍色輝光 */}
    <div className="-translate-x-1/2 absolute h-[114px] left-1/2 mix-blend-screen top-[171px] w-[370px]">
      <div data-light="glow" className="absolute inset-[-87.72%_-27.03%]">
        <img
          alt=""
          className="block max-w-none size-full"
          src={horizonGlowImg}
        />
      </div>
    </div>
  </>
))

export default Backdrop
