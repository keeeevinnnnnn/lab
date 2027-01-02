import { SPEC_DECK_INERT, SPEC_DECK_TILE } from "../../constants"
import type { SpecDeckThumb } from "../../types"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo } from "react"

type TileProps = {
  /** 小節編號 */
  no: string
  title: string
  /** 正在看這一節 */
  isCurrent: boolean
  /** 先別動 */
  isStop: boolean
  thumb?: SpecDeckThumb
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 一節的小卡：有大圖的放縮圖，其餘只有名稱 */
const Tile = memo(
  ({ no, title, isCurrent, isStop, thumb, onOpen }: TileProps) => {
    const thumbWidth = thumb?.getWidth(no)
    const { width, minScale } = SPEC_DECK_TILE

    const handleOpen = useMemoizedFn(() => onOpen(no))

    return (
      <div
        className={clsx(
          styles.deckTile,
          isCurrent && styles["deckTile--current"],
          !thumbWidth && styles["deckTile--plain"],
        )}
        data-tile={no}
      >
        {/* 縮圖：有大圖才顯示 */}
        {thumb && thumbWidth && (
          <div
            className="deckTile-thumb"
            data-thumb
            aria-hidden
            {...SPEC_DECK_INERT}
          >
            <div
              style={{
                width: thumbWidth,
                transform: `scale(${Math.max(minScale, width / thumbWidth)})`,
                transformOrigin: "0 0",
              }}
            >
              {thumb.render(no, false)}
            </div>
          </div>
        )}

        {/* 編號 & 名稱，整張都點得到 */}
        <button
          type="button"
          className="deckTile-name"
          aria-current={isCurrent}
          onClick={handleOpen}
        >
          <em>{no}</em>
          {title}
          {/* 先別動 */}
          {isStop && <i />}
        </button>
      </div>
    )
  },
)

Tile.displayName = "Tile"

export default Tile
