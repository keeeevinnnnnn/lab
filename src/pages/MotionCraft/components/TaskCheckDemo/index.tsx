import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import {
  TASK_CHECK_INITIAL,
  TASK_CHECK_ITEMS,
  TASK_CHECK_OPTIONS,
} from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, useState } from "react"

/** 任務完成打勾：有先後與直接換兩版 */
const TaskCheckDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(TASK_CHECK_OPTIONS, "steps")
  /** 完成的任務 */
  const [done, setDone] = useState(TASK_CHECK_INITIAL)

  /** 當前版本的說明 */
  const note =
    TASK_CHECK_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  /** 點一列 → 打勾或取消 */
  const handleToggle = useMemoizedFn((value: number) =>
    setDone((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    ),
  )

  /** 回到一開始 */
  const handleReplay = useMemoizedFn(() => setDone(TASK_CHECK_INITIAL))

  return (
    <DemoCard
      className={styles.taskCheckDemo}
      title="任務完成打勾"
      variant={variant}
      variantOptions={TASK_CHECK_OPTIONS}
      onVariantChange={changeVariant}
      desc="任務完成的那一下分三步：框先填滿，勾晚一拍出來，刪除線再從左畫到右、文字跟著變淡。完成讀起來是一件小事發生了，不是圖示瞬間換掉。"
      note={note}
      onReplay={handleReplay}
    >
      <DemoCard.Col>
        <ul
          className={clsx(
            "taskCheckDemo-list",
            `taskCheckDemo-list--${variant}`,
          )}
        >
          {TASK_CHECK_ITEMS.map((item) => (
            <li key={item.value}>
              {/* 一列任務：框與勾 → 名稱與刪除線 → 獎勵 */}
              <MotionButton
                className={clsx(
                  "taskCheckDemo-row",
                  done.includes(item.value) && "taskCheckDemo-row--done",
                )}
                onClick={() => handleToggle(item.value)}
              >
                <span className="taskCheckDemo-box">
                  <span className="taskCheckDemo-boxFill" />
                  <span className="taskCheckDemo-tick" />
                </span>
                <span className="taskCheckDemo-label">
                  {item.label}
                  <span className="taskCheckDemo-strike" />
                </span>
                <span className="taskCheckDemo-reward">{item.reward}</span>
              </MotionButton>
            </li>
          ))}
        </ul>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default TaskCheckDemo
