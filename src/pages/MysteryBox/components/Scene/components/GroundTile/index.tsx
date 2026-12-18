import clsx from "clsx"
import { memo } from "react"

type GroundTileProps = {
  /** 外框的位置與寬高 */
  box: string
  /** 方塊邊長 */
  size: string
}

/** 地面方塊 */
const GroundTile = memo(({ box, size }: GroundTileProps) => (
  <div
    className={clsx(
      "-translate-x-1/2 absolute flex items-center justify-center",
      box,
    )}
  >
    <div className="-rotate-35 flex-none scale-y-95 skew-x-19">
      <div
        className={clsx(
          "pointer-events-none relative rounded-[22.2px] shadow-[0px_6px_0px_0px_#4926d3,0px_10px_7.1px_0px_#001484]",
          size,
        )}
      >
        <div className="absolute inset-0 rounded-[22.2px] groundA" />
        <div className="absolute inset-0 mix-blend-soft-light rounded-[22.2px] groundB" />
        <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_-2px_10.1px_0px_#96fff640,inset_0px_4px_14px_0px_white]" />
      </div>
    </div>
  </div>
))

export default GroundTile
