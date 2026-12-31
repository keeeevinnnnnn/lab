import { PORTAL_DONE_LABEL, PORTAL_MARKED_LABEL } from "../../../../constants"
import type { PortalShot } from "../../../../shotTypes"
import type { PortalBoard } from "../../../../types"
import { useBoard } from "../../boardContext"
import Shot from "../Shot"
import Strips from "../Strips"
import styles from "./index.module.scss"
import ShotTag from "@/components/SpecPage/components/ShotTag"
import clsx from "clsx"
import { memo } from "react"

type FrameProps = {
  board: PortalBoard
  /** 列表與選單 */
  shots: PortalShot[]
}

/** 拿來查的一塊圖：上下兩張時的標籤 → 列表與選單 → 圖上看不到的字 */
const Frame = memo(({ board, shots }: FrameProps) => {
  const { isStacked, viewer, strips } = board

  /** 畫的是不是改完的樣子 */
  const { isDone } = useBoard()

  return (
    <div
      className={clsx(
        isStacked && styles.stacked,
        isStacked && (isDone ? styles.done : styles.mark),
      )}
    >
      {/* 這一張是什麼 & 誰登入看到的：上下兩張才顯示 */}
      {isStacked && (
        <div className="frame-head">
          <ShotTag
            tone={isDone ? "done" : "mark"}
            label={isDone ? PORTAL_DONE_LABEL : PORTAL_MARKED_LABEL}
          />
          {viewer && !isDone && <span>{viewer}看到的畫面</span>}
        </div>
      )}

      <div className="board-frame">
        {/* 示意圖，好幾張的左右並排 */}
        <div className={clsx(shots.length > 1 && "board-shots--side")}>
          {shots.map((shot, i) => (
            <figure key={i} className={`board-shot board-shot--${shot.kind}`}>
              {shot.name && <figcaption>{shot.name}</figcaption>}
              <Shot shot={shot} />
            </figure>
          ))}
        </div>

        {/* 圖上看不到的字：有才顯示 */}
        <Strips strips={strips} />
      </div>
    </div>
  )
})

Frame.displayName = "Frame"

export default Frame
