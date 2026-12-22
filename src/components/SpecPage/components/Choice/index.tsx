import { useSpec } from "../../context"
import type { SpecChoiceBlock, SpecOption } from "../../types"
import Rich from "../Rich"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo } from "react"

type ChoiceProps = {
  /** 要讀者決定的一題 */
  block: SpecChoiceBlock
}

/** 要讀者決定的一題：這一題在問什麼 → 每個選項一顆 */
const Choice = memo(({ block }: ChoiceProps) => {
  /** 每一題選了什麼 & 右側畫面目前的情境 */
  const { answers, onAnswer, sceneKey, onPick } = useSpec()

  const picked = answers[block.id]

  /** 點選項 → 記下這一題的決定，有畫面的跟著換；再點一次取消 */
  const handleSelect = useMemoizedFn((option: SpecOption) => {
    onAnswer(block.id, option.value)
    if (option.scene) onPick(option.scene)
  })

  return (
    <div className={styles.specChoice}>
      {block.title && (
        <strong className="specChoice-title">{block.title}</strong>
      )}
      {block.options.map((option) => (
        <div
          key={option.value}
          className={clsx(
            "specChoice-option",
            option.value === picked && "specChoice-option--picked",
          )}
        >
          {/* 選項名稱，整列可點 */}
          <MotionButton
            className="specChoice-pick"
            onClick={() => handleSelect(option)}
          >
            <i className="specChoice-dot" />
            <span className="specChoice-label">{option.label}</span>
            {option.isSuggested && (
              <span className="specChoice-suggest">參考做法</span>
            )}
            {option.scene && (
              <span className="specSection-play">
                {option.scene === sceneKey ? "顯示中" : "▸ 畫面"}
              </span>
            )}
          </MotionButton>
          {option.text && (
            <div className="specChoice-text">
              <Rich text={option.text} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
})

export default Choice
