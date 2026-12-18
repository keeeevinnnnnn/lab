import { SCENE_TICKER_PER_ROW, SCENE_TICKER_ROWS } from "../../constants"
import box1Img from "../../images/box-1.webp"
import boxSparkImg from "../../images/box-spark.webp"
import mascotImg from "../../images/mascot.webp"
import shipSparkImg from "../../images/ship-spark.svg"
import shipTrail1Img from "../../images/ship-trail-1.svg"
import shipTrail2Img from "../../images/ship-trail-2.svg"
import shipImg from "../../images/ship.webp"
import titleSparkImg from "../../images/title-spark.svg"
import { memo } from "react"

/** 前景：飛船 → 吉祥物 → 中獎播報 → 主設備的盲盒與星光 → 標題旁星光 */
const Foreground = memo(() => (
  <>
    {/* 飛船：機身 → 兩道尾跡 → 星光 */}
    <div className="absolute flex h-[55.382px] items-center justify-center right-[2.92px] top-[31.05px] w-[73.635px]">
      <div className="flex-none rotate-[9.73deg]">
        <div className="h-[44.699px] relative w-[67.048px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={shipImg}
          />
        </div>
      </div>
    </div>
    <div
      className="absolute flex inset-[4.09%_15.61%_94.64%_81.93%] items-center justify-center"
      style={{ containerType: "size" }}
    >
      <div className="flex-none h-[hypot(-64.3314cqw,35.6686cqh)] rotate-[60.99deg] w-[hypot(35.6686cqw,64.3314cqh)]">
        <div className="relative size-full">
          <div className="absolute inset-[-67.86%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src={shipTrail1Img}
            />
          </div>
        </div>
      </div>
    </div>
    <div
      className="absolute flex inset-[5.87%_14.78%_93.36%_83.74%] items-center justify-center"
      style={{ containerType: "size" }}
    >
      <div className="flex-none h-[hypot(-46.1972cqw,53.8028cqh)] rotate-[40.65deg] w-[hypot(53.8028cqw,46.1972cqh)]">
        <div className="relative size-full">
          <div className="absolute inset-[-166.56%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src={shipTrail2Img}
            />
          </div>
        </div>
      </div>
    </div>
    <div
      className="absolute flex inset-[3.21%_-1.38%_93.39%_93.69%] items-center justify-center"
      style={{ containerType: "size" }}
    >
      <div className="flex-none h-[hypot(-5.95001cqw,91.7101cqh)] rotate-[4.32deg] w-[hypot(94.05cqw,8.28991cqh)]">
        <div data-light="spark" className="relative size-full">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={shipSparkImg}
          />
        </div>
      </div>
    </div>

    {/* 吉祥物 */}
    <div className="absolute flex h-[143.869px] items-center justify-center left-[-9px] top-[95px] w-[145.539px]">
      <div className="flex-none rotate-[2.87deg]">
        <div className="h-[137.083px] relative w-[138.843px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={mascotImg}
          />
        </div>
      </div>
    </div>

    {/* 中獎播報：兩行，每行三條膠囊（獎品 & 用戶名） */}
    {SCENE_TICKER_ROWS.map((row) => (
      <div key={row} className="tk-row">
        {SCENE_TICKER_PER_ROW.map((item) => (
          <div key={item} className="tk-item f-inter">
            <span className="tk-prize" />
            <span className="tk-name" />
          </div>
        ))}
      </div>
    ))}

    {/* 主設備的橙黃盲盒與兩顆星光：疊在播報上面 */}
    <div className="-translate-x-1/2 absolute flex h-[83.668px] items-center justify-center left-[calc(50%+6.03px)] top-[159.12px] w-[84.037px]">
      <div className="flex-none rotate-[3.83deg]">
        <div data-box="1" className="box h-[78.567px] relative w-[78.963px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={box1Img}
          />
        </div>
      </div>
    </div>
    <div className="box-spark absolute flex items-center justify-center left-[126px] size-[89.452px] top-[161px]">
      <div className="-scale-y-100 flex-none rotate-[-156.01deg]">
        <div data-light="spark" className="relative size-[67.757px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={boxSparkImg}
          />
        </div>
      </div>
    </div>
    <div className="box-spark absolute flex items-center justify-center left-[200px] size-[62.859px] top-[141px]">
      <div className="flex-none rotate-[-23.99deg]">
        <div data-light="spark" className="relative size-[47.614px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={boxSparkImg}
          />
        </div>
      </div>
    </div>

    {/* 標題旁星光 */}
    <div className="absolute inset-[3.3%_76.61%_95.22%_20.51%]">
      <div data-light="spark" className="absolute inset-[-61.01%]">
        <img
          alt=""
          className="block max-w-none size-full"
          src={titleSparkImg}
        />
      </div>
    </div>
  </>
))

export default Foreground
