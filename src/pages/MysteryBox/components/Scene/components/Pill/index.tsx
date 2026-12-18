import clsx from "clsx"
import { memo } from "react"

type PillProps = {
  /** 所屬設備編號 */
  dev: number
  /** 最高獎金 */
  amount: string
  /** 中心點位置 */
  position: string
}

/** 設備上的獎金按鈕：金額 & 說明 → GO */
const Pill = memo(({ dev, amount, position }: PillProps) => (
  <div
    data-dev={dev}
    className={clsx(
      "pill -translate-x-1/2 -translate-y-1/2 absolute border-2 border-[#a175ff] border-solid flex gap-[4px] h-[38px] items-center rounded-[99px] w-max",
      position,
    )}
  >
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none rounded-[99px] pillBg"
    />
    <div className="[word-break:break-word] capitalize flex flex-col gap-[2px] items-start leading-[normal] not-italic px-[12px] relative shrink-0">
      <p className="f-inter font-bold relative shrink-0 text-[14px] text-white tracking-[0.28px] w-full">
        {amount}
      </p>
      <p className="f-inter font-normal relative shrink-0 text-[#fffb00] text-[10px] w-full">
        你將獲得最高
      </p>
    </div>
    <div className="flex flex-col h-[38px] items-center justify-center px-[5px] py-[10px] relative shrink-0">
      <div className="flex items-center justify-center px-[4px] py-[2px] relative rounded-[99px] shrink-0 size-[30px]">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none rounded-[99px] goBg"
        />
        <p className="f-go leading-[normal] relative shrink-0 text-[#ff4a59] text-[16px] tracking-[0.32px] whitespace-nowrap">
          GO
        </p>
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_4px_4px_0px_#ffffff40]" />
      </div>
    </div>
    <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_0px_12px_0px_#00b2ffa6]" />
    {/* 描邊高光 */}
    <div className="pill-ring">
      <i />
    </div>
  </div>
))

export default Pill
