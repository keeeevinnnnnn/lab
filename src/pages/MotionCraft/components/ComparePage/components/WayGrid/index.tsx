import { getCompareCols } from "../../constants"
import type {
  CompareAsk,
  CompareSceneProps,
  CompareTiming,
  CompareWay,
} from "../../types"
import WayTag from "../WayTag"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { type ComponentType, type CSSProperties, memo } from "react"

type WayGridProps = {
  /** 幾種做法 */
  ways: CompareWay[]
  /** 每一種的時間，順序同上 */
  timings: CompareTiming[]
  /** 目前選第幾種 */
  activeIndex: number
  /** 每一組條件目前選了什麼 */
  ask: CompareAsk
  /** 被比較的畫面 */
  Scene: ComponentType<CompareSceneProps>
  /** 點了某一種 */
  onPick: (value: string) => void
}

/** 每一種做法一格：小畫面 → 編號 & 名稱 & 標籤 → 時間 */
const WayGrid = memo(
  ({ ways, timings, activeIndex, ask, Scene, onPick }: WayGridProps) => {
    /** 一列幾個 */
    const cols = getCompareCols(ways.length)
    /** 選中框在第幾欄第幾列 */
    const cssVars = {
      "--cols": cols,
      "--col": activeIndex % cols,
      "--row": Math.floor(activeIndex / cols),
    } as CSSProperties

    return (
      <div className={styles.wayGrid} style={cssVars}>
        {/* 選中框底下的光 */}
        <span className="wayGrid-glow" />
        {/* 選中框 & 角標 */}
        <span className="wayGrid-marker">
          <span className="wayGrid-tag">正在看</span>
        </span>
        {ways.map((way, index) => (
          <MotionButton
            key={way.value}
            className={clsx(
              "wayGrid-cell",
              index === activeIndex && "wayGrid-cell--active",
            )}
            onClick={() => onPick(way.value)}
          >
            <span className="wayGrid-shot">
              <span className="wayGrid-fit" data-scene={way.value}>
                <Scene isMini ask={ask} />
              </span>
            </span>
            {/* 還沒選的，滑過才出現的角標 */}
            <span className="wayGrid-tag wayGrid-tag--pick">放大看</span>
            <span className="wayGrid-text">
              <span className="wayGrid-no">{index + 1}</span>
              <span className="wayGrid-head">
                <span className="wayGrid-name">{way.label}</span>
                <WayTag
                  isSuggested={way.isSuggested}
                  warning={timings[index].warning}
                />
              </span>
              <span className="wayGrid-time">{timings[index].summary}</span>
            </span>
          </MotionButton>
        ))}
      </div>
    )
  },
)

export default WayGrid
