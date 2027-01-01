import type { PortalShot } from "../../../../shotTypes"
import type { PortalBoard } from "../../../../types"
import { useBoard } from "../../boardContext"
import Head from "../Head"
import Shot from "../Shot"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo, type ReactNode } from "react"

type FrameProps = {
  board: PortalBoard
  /** 列表與選單 */
  shots: PortalShot[]
  /** 圖下面的細節，改完的樣子沒有 */
  children?: ReactNode
}

/** 拿來查的一塊圖：抬頭 → 列表與選單 → 點開的字 → 圖下面的細節 */
const Frame = memo(({ board, shots, children }: FrameProps) => {
  const { isStacked, viewer } = board

  /** 畫的是不是改完的樣子 & 點開的字 */
  const { isDone, panel } = useBoard()

  return (
    <div
      className={clsx(
        styles.frame,
        isStacked && styles.stacked,
        isStacked && (isDone ? styles.done : styles.mark),
      )}
      data-frame
    >
      {/* 抬頭：列表上下兩張才顯示 */}
      {isStacked && (
        <div className="frame-head">
          <Head viewer={viewer} />
        </div>
      )}

      {/* 示意圖，好幾張的左右並排 */}
      <div className="board-frame">
        <div className={clsx(shots.length > 1 && "board-shots--side")}>
          {shots.map((shot, i) => (
            <figure key={i} className={`board-shot board-shot--${shot.kind}`}>
              {shot.name && <figcaption>{shot.name}</figcaption>}
              <Shot shot={shot} />
            </figure>
          ))}
        </div>
      </div>

      {/* 點開的字：有點開才顯示 */}
      {panel && <div className="frame-panel">{panel}</div>}

      {children}
    </div>
  )
})

Frame.displayName = "Frame"

export default Frame
