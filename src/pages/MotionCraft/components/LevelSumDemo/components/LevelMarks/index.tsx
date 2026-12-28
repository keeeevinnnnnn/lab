import type { LevelWay } from "../../constants"
import { groupLevels } from "../../plan"
import styles from "./index.module.scss"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { chunk } from "lodash"
import { type CSSProperties, memo } from "react"

/** 全部排開時一行最多幾顆 */
const GRID_ROW = 9

/** 等級標籤的圖，換主題時換這一組 */
const LEVEL_IMAGES = import.meta.glob<string>("../../images/level-*.webp", {
  eager: true,
  query: "?url",
  import: "default",
})

/** 某一關的標籤圖 */
export const getLevelImage = (level: number) =>
  LEVEL_IMAGES[`../../images/level-${level}.webp`]

/** 一顆等級標籤 */
const Tag = memo(({ level, mark }: { level: number; mark?: number }) => (
  <i
    className="levelMarks-tag"
    data-mark={mark}
    style={
      { "--level-image": `url("${getLevelImage(level)}")` } as CSSProperties
    }
  />
))

type LevelMarksProps = {
  way: LevelWay
  /** 領到哪幾關 */
  levels: number[]
  /** 每一關各領多少 */
  shares: number[]
}

/** 窗裡的等級標籤，放在 YOU HAVE WON! 的位置 */
const LevelMarks = memo(({ way, levels, shares }: LevelMarksProps) => (
  <div className={styles.levelMarks}>
    <div className={clsx("levelMarks", `levelMarks--${way}`)}>
      {way === "belt" &&
        levels.map((level, index) => (
          <Tag key={level} level={level} mark={index} />
        ))}
      {/* 一塊牌 → 這一關加多少 */}
      {way === "swap" && (
        <>
          <span className="levelMarks-tagFrame">
            <span className="levelMarks-strip">
              {levels.map((level) => (
                <Tag key={level} level={level} />
              ))}
            </span>
          </span>
          <span className="levelMarks-addFrame">
            <span className="levelMarks-strip">
              {shares.map((share, index) => (
                <span key={index} className="levelMarks-add">
                  +₱{formatThousand(share, 0)}
                </span>
              ))}
            </span>
          </span>
        </>
      )}
      {way === "grid" &&
        chunk(levels, GRID_ROW).map((row, rowIndex) => (
          <span key={rowIndex} className="levelMarks-row">
            {row.map((level, index) => (
              <i
                key={level}
                className="levelMarks-number"
                data-mark={rowIndex * GRID_ROW + index}
              >
                {level}
              </i>
            ))}
          </span>
        ))}
      {/* 第三顆：剩下幾關 */}
      {way === "rest" &&
        groupLevels(way, levels).map((group, index) =>
          group.length > 1 ? (
            <i key={index} className="levelMarks-more" data-mark={index}>
              +{group.length}
            </i>
          ) : (
            <Tag key={index} level={group[0]} mark={index} />
          ),
        )}
    </div>
  </div>
))

export default LevelMarks
