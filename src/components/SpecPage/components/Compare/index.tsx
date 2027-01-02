import { useSpec } from "../../context"
import type { SpecCompareBlock } from "../../types"
import Play from "../Play"
import Rich from "../Rich"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import clsx from "clsx"
import { Fragment, memo, type CSSProperties } from "react"

type CompareProps = {
  /** 對照表 */
  block: SpecCompareBlock
}

/** 對照表：欄名 → 一個對象一列，每一版做法一格 */
const Compare = memo(({ block }: CompareProps) => {
  /** 右側畫面目前的情境 & 換畫面 */
  const { sceneKey, echoKey, onPick } = useSpec()

  /** 做法有幾版 */
  const cssVars = { "--compare-cols": block.head.length - 1 } as CSSProperties

  return (
    <div className={styles.specCompare} style={cssVars}>
      {/* 欄名 */}
      {block.head.map((name, i) => (
        <span key={name} className="specCompare-head">
          {name}
          {i === block.suggest && (
            <span className="specSection-suggest">參考做法</span>
          )}
        </span>
      ))}

      {block.rows.map((row) => (
        <Fragment key={row.label}>
          {/* 對象 */}
          <strong className="specCompare-label">{row.label}</strong>

          {/* 每一版做法 */}
          {row.cells.map((cell) => (
            <MotionButton
              key={cell.scene}
              className={clsx(
                "specCompare-cell",
                cell.scene === sceneKey && "specCompare-cell--active",
              )}
              onClick={() => onPick(cell.scene)}
            >
              <Spotlight />
              <span className="specCompare-text">
                <Rich text={cell.text} />
              </span>
              <Play
                active={cell.scene === sceneKey}
                echo={cell.scene === echoKey}
              />
            </MotionButton>
          ))}
        </Fragment>
      ))}
    </div>
  )
})

export default Compare
