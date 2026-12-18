import { maskStyle, SCENE_STRIPES } from "../../constants"
import gridAImg from "../../images/grid-a.svg"
import gridBImg from "../../images/grid-b.svg"
import gridMaskImg from "../../images/grid-mask.svg"
import groundBaseImg from "../../images/ground-base.svg"
import groundDot1Img from "../../images/ground-dot-1.svg"
import groundDot2Img from "../../images/ground-dot-2.svg"
import groundDot3Img from "../../images/ground-dot-3.svg"
import groundDot4Img from "../../images/ground-dot-4.svg"
import groundEdgeImg from "../../images/ground-edge.svg"
import groundTopImg from "../../images/ground-top.svg"
import clsx from "clsx"
import { memo } from "react"

/** 內容區地面：底 → 邊緣小燈 → 網格線 → 色條 */
const Ground = memo(() => (
  <div className="absolute h-[737px] left-0 top-[211px] w-[390px]">
    <div className="-translate-x-1/2 absolute h-[777px] left-1/2 top-[-20px] w-[978px]">
      <img
        alt=""
        className="absolute block inset-0 max-w-none size-full"
        src={groundBaseImg}
      />
    </div>
    <div className="absolute h-[729.855px] left-[-268px] top-[-3.86px] w-[926px]">
      <div className="absolute inset-[-0.14%_-0.22%_-0.41%_-0.22%]">
        <img
          alt=""
          className="block max-w-none size-full"
          src={groundEdgeImg}
        />
      </div>
    </div>

    {/* 邊緣小燈 */}
    <div className="absolute h-[5px] left-[271px] top-[-7px] w-[11.5px]">
      <div className="absolute inset-[-20%_-17.39%_-60%_-17.39%]">
        <img
          alt=""
          className="block max-w-none size-full"
          src={groundDot1Img}
        />
      </div>
    </div>
    <div className="absolute h-[4px] left-[259px] top-[-9px] w-[8px]">
      <div className="absolute inset-[-25%_-25%_-75%_-25%]">
        <img
          alt=""
          className="block max-w-none size-full"
          src={groundDot2Img}
        />
      </div>
    </div>
    <div className="absolute flex h-[5px] items-center justify-center left-[108px] top-[-7px] w-[11.5px]">
      <div className="-scale-y-100 flex-none rotate-180">
        <div className="h-[5px] relative w-[11.5px]">
          <div className="absolute inset-[-20%_-17.39%_-60%_-17.39%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src={groundDot3Img}
            />
          </div>
        </div>
      </div>
    </div>
    <div className="absolute flex h-[4px] items-center justify-center left-[123.5px] top-[-9px] w-[8px]">
      <div className="-scale-y-100 flex-none rotate-180">
        <div className="h-[4px] relative w-[8px]">
          <div className="absolute inset-[-25%_-25%_-75%_-25%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src={groundDot4Img}
            />
          </div>
        </div>
      </div>
    </div>
    <div className="-translate-x-1/2 absolute h-[737px] left-1/2 top-0 w-[926px]">
      <img
        alt=""
        className="absolute block inset-0 max-w-none size-full"
        src={groundTopImg}
      />
    </div>

    {/* 地面網格線 */}
    <div className="-translate-x-1/2 -translate-y-1/2 absolute flex h-[928.971px] items-center justify-center left-[calc(50%-12.49px)] top-[calc(50%-110.53px)] w-[3377.256px]">
      <div className="-skew-x-56 flex-none scale-y-[56.00000000000001%]">
        <div
          className="h-[1661.271px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[1248.113px_206.513px] mask-size-[926px_737px] opacity-10 relative w-[2000px]"
          style={maskStyle(gridMaskImg)}
        >
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={gridAImg}
          />
        </div>
      </div>
    </div>
    <div className="-translate-x-1/2 -translate-y-1/2 absolute flex h-[609.297px] items-center justify-center left-[calc(50%-152.54px)] top-[calc(50%-110.53px)] w-[2499.442px]">
      <div className="flex-none rotate-146 scale-y-[56.00000000000001%] skew-x-56">
        <div
          className="h-[1596.123px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[949.259px_46.675px] mask-size-[926px_737px] opacity-10 relative w-[1089.6px]"
          style={maskStyle(gridMaskImg)}
        >
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={gridBImg}
          />
        </div>
      </div>
    </div>

    {/* 色條 */}
    {SCENE_STRIPES.map((stripe) => (
      <div
        key={stripe.box}
        className={clsx(
          "absolute flex items-center justify-center",
          stripe.box,
        )}
      >
        <div className={clsx("flex-none", stripe.tilt)}>
          <div
            className={clsx(
              "h-[5.785px] relative shadow-[0px_1px_1px_0px_#00000033] w-[20.373px]",
              stripe.color,
            )}
          />
        </div>
      </div>
    ))}
  </div>
))

export default Ground
