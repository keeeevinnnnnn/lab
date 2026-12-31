import { SPEC_NAV_MOVE, SPEC_SCREEN_CAPTION_SWAP } from "../../animations"
import { findSpecSwitchCase } from "../../constants"
import { useSpec } from "../../context"
import type { SpecSwitch, SpecSwitchCase } from "../../types"
import PeekHost from "../PeekHost"
import Play from "../Play"
import Rich from "../Rich"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import {
  memo,
  useId,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react"

type SwitchesProps = {
  /** 可以撥的條件 */
  items: SpecSwitch[]
  /** 原文寫了結果的組合 */
  cases: SpecSwitchCase[]
}

/** 可以撥的條件：每個條件一排選項 → 兩個條件時攤開每一種組合的結果，其餘只顯示目前這一組 */
const Switches = memo(({ items, cases }: SwitchesProps) => {
  /** 右側畫面目前的情境 & 換畫面 */
  const { sceneKey, echoKey, onPick } = useSpec()
  /** 每個條件撥到第幾個選項 */
  const [picked, setPicked] = useState(() => items.map(() => 0))
  /** 選中底 */
  const layoutId = useId()

  /** 這個組合原文寫的結果，沒寫就沒有 */
  const found = findSpecSwitchCase(cases, picked)
  /** 剛好兩個條件時，第一個當列、第二個當欄 */
  const [rowSwitch, colSwitch] = items.length === 2 ? items : []
  /** 總覽表有幾欄 */
  const cssVars = {
    "--switch-cols": colSwitch?.options.length ?? 0,
  } as CSSProperties

  /** 撥到某個組合 → 結果有畫面就跟著換 */
  const handlePickCombo = useMemoizedFn((next: number[]) => {
    const scene = findSpecSwitchCase(cases, next)?.scene
    setPicked(next)
    if (scene && scene !== sceneKey) onPick(scene)
  })

  /** 總覽格裡可能有參照，格子不能是按鈕；鍵盤的 Enter 與空白鍵照樣撥到那一組 */
  const handleCellKey = useMemoizedFn(
    (event: KeyboardEvent<HTMLElement>, next: number[]) => {
      if (event.target !== event.currentTarget) return
      if (event.key !== "Enter" && event.key !== " ") return
      event.preventDefault()
      handlePickCombo(next)
    },
  )

  /** 撥一個條件 */
  const handlePick = useMemoizedFn((row: number, option: number) =>
    handlePickCombo(picked.map((value, i) => (i === row ? option : value))),
  )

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

      {/* 兩個條件：每一種組合的結果攤成一張表，點一格等於撥到那一組 */}
      {rowSwitch && colSwitch && (
        <div className="specSwitches-grid" style={cssVars}>
          <span />
          {colSwitch.options.map((option) => (
            <span key={option} className="specSwitches-gridHead">
              {option}
            </span>
          ))}
          {rowSwitch.options.map((rowOption, r) => (
            <PeekHost key={rowOption}>
              <span className="specSwitches-gridHead">{rowOption}</span>
              {colSwitch.options.map((colOption, c) => {
                const item = findSpecSwitchCase(cases, [r, c])
                const isPicked = picked[0] === r && picked[1] === c
                return (
                  <div
                    key={colOption}
                    role="button"
                    tabIndex={0}
                    className={clsx(
                      "specSwitches-cell",
                      isPicked && "specSwitches-cell--active",
                      !item && "specSwitches-cell--none",
                    )}
                    onClick={() => handlePickCombo([r, c])}
                    onKeyDown={(event) => handleCellKey(event, [r, c])}
                  >
                    <span className="specSwitches-cellText">
                      <Rich text={item?.text ?? "原文沒寫這個組合會怎樣。"} />
                    </span>
                    {item?.scene && (
                      <Play
                        active={isPicked && item.scene === sceneKey}
                        echo={item.scene === (sceneKey ?? echoKey)}
                      />
                    )}
                  </div>
                )
              })}
            </PeekHost>
          ))}
        </div>
      )}

      {/* 其他數量的條件：只顯示目前這個組合的結果 */}
      {!colSwitch && (
        <div
          className={clsx(
            "specSwitches-result",
            !found && "specSwitches-result--none",
          )}
        >
          <motion.span
            key={found?.text ?? ""}
            className="specSwitches-resultText"
            {...SPEC_SCREEN_CAPTION_SWAP}
          >
            <Rich text={found?.text ?? "原文沒寫這個組合會怎樣。"} />
          </motion.span>
          {found?.scene && (
            <MotionButton className="specSwitches-show" onClick={handleShow}>
              <Play
                active={found.scene === sceneKey}
                echo={found.scene === echoKey}
              />
            </MotionButton>
          )}
        </div>
      )}
    </div>
  )
})

Switches.displayName = "Switches"

export default Switches
