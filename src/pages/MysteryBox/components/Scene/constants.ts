import type { CSSProperties } from "react"

/** 地面色條：位置、傾斜方向與顏色 */
// prettier-ignore
export const SCENE_STRIPES: { box: string; tilt: string; color: string }[] = [
  { box: "h-[14.164px] left-[246.99px] top-[159.07px] w-[21.904px]", tilt: "rotate-[-35.17deg] scale-y-87 skew-x-30", color: "bg-[#23e0fe]" },
  { box: "h-[14.164px] left-[264.24px] top-[168.63px] w-[21.904px]", tilt: "rotate-[-35.17deg] scale-y-87 skew-x-30", color: "bg-[#b672fe]" },
  { box: "h-[14.164px] left-[256.12px] top-[163.84px] w-[21.904px]", tilt: "rotate-[-35.17deg] scale-y-87 skew-x-30", color: "bg-[#23e0fe]" },
  { box: "h-[14.047px] left-[298.58px] top-[292.17px] w-[21.998px]", tilt: "rotate-[34.59deg] scale-y-87 -skew-x-30", color: "bg-[#23e0fe]" },
  { box: "h-[14.047px] left-[281.01px] top-[301.69px] w-[21.998px]", tilt: "rotate-[34.59deg] scale-y-87 -skew-x-30", color: "bg-[#b672fe]" },
  { box: "h-[14.047px] left-[289.09px] top-[296.82px] w-[21.998px]", tilt: "rotate-[34.59deg] scale-y-87 -skew-x-30", color: "bg-[#23e0fe]" },
  { box: "h-[13.957px] left-[69.97px] top-[314.06px] w-[22.067px]", tilt: "rotate-[-34.14deg] scale-y-87 skew-x-30", color: "bg-[#23e0fe]" },
  { box: "h-[13.957px] left-[87.05px] top-[323.92px] w-[22.067px]", tilt: "rotate-[-34.14deg] scale-y-87 skew-x-30", color: "bg-[#23e0fe]" },
  { box: "h-[13.957px] left-[96.1px] top-[329.85px] w-[22.067px]", tilt: "rotate-[-34.14deg] scale-y-87 skew-x-30", color: "bg-[#b672fe]" },
  { box: "h-[13.957px] left-[79.01px] top-[318.99px] w-[22.067px]", tilt: "rotate-[-34.14deg] scale-y-87 skew-x-30", color: "bg-[#23e0fe]" },
]

/** 中獎播報的行數與每行膠囊數 */
export const SCENE_TICKER_ROWS = [0, 1]
export const SCENE_TICKER_PER_ROW = [0, 1, 2]

/** 圖片當遮罩用的行內樣式 */
export const maskStyle = (url: string): CSSProperties => ({
  maskImage: `url(${url})`,
  WebkitMaskImage: `url(${url})`,
})
