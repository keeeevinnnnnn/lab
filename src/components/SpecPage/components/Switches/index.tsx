import { SPEC_NAV_MOVE, SPEC_SCREEN_TEXT_SWAP } from "../../animations"
import { findSpecSwitchCase } from "../../constants"
import { useSpec } from "../../context"
import type { SpecSwitch, SpecSwitchCase } from "../../types"
import Play from "../Play"
import Rich from "../Rich"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useId, useState } from "react"

type SwitchesProps = {
  /** 可以撥的條件 */
  items: SpecSwitch[]
  /** 原文寫了結果的組合 */
  cases: SpecSwitchCase[]
}

/** 可以撥的條件：每個條件一排選項 → 這個組合原文寫的結果 */
const Switches = memo(({ items, cases }: SwitchesProps) => {
  /** 右側畫面目前的情境 & 換畫面 */
  const { sceneKey, onPick } = useSpec()
  /** 每個條件撥到第幾個選項 */
  const [picked, setPicked] = useState(() => items.map(() => 0))
  /** 選中底 */
  const layoutId = useId()

  /** 這個組合原文寫的結果，沒寫就沒有 */
  const found = findSpecSwitchCase(cases, picked)

  /** 撥一個條件 → 結果有畫面就跟著換 */
  const handlePick = useMemoizedFn((row: number, option: number) => {
    const next = picked.map((value, i) => (i === row ? option : value))
    const scene = findSpecSwitchCase(cases, next)?.scene
    setPicked(next)
    if (scene && scene !== sceneKey) onPick(scene)
  })

  /** 看這個結果的畫面 */
  const handleShow = useMemoizedFn(() => {
    if (found?.scene && found.scene !== sceneKey) onPick(found.scene)
  })

  return (
    <div className={styles.specSwitches}>
      {/* 每個條件一排 */}
      {items.map((item, row) => (
        <div key={item.label} className="specSwitches-row">
          <span className="specSwitches-label">
            <Rich text={item.label} />
          </span>
          <div className="specSwitches-seg">
            {item.options.map((option, i) => (
              <MotionButton
                key={option}
                className={clsx(
                  "specSwitches-option",
                  picked[row] === i && "specSwitches-option--active",
                )}
                onClick={() => handlePick(row, i)}
              >
                {picked[row] === i && (
                  <motion.span
                    className="specSwitches-optionBg"
                    layoutId={`${layoutId}-${row}`}
                    layoutDependency={picked[row]}
                    transition={SPEC_NAV_MOVE}
                  />
                )}
                <span className="specSwitches-optionLabel">{option}</span>
              </MotionButton>
            ))}
          </div>
        </div>
      ))}

      {/* 這個組合的結果 */}
      <div
        className={clsx(
          "specSwitches-result",
          !found && "specSwitches-result--none",
        )}
      >
        <motion.span
          key={found?.text ?? ""}
          className="specSwitches-resultText"
          {...SPEC_SCREEN_TEXT_SWAP}
        >
          <Rich text={found?.text ?? "原文沒寫這個組合會怎樣。"} />
        </motion.span>
        {found?.scene && (
          <MotionButton className="specSwitches-show" onClick={handleShow}>
            <Play active={found.scene === sceneKey} />
          </MotionButton>
        )}
      </div>
    </div>
  )
})

Switches.displayName = "Switches"

export default Switches
