import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import { TASK_ISLAND_PANEL, TASK_ISLAND_SWAP } from "./animations"
import {
  TASK_ISLAND_MAX,
  TASK_ISLAND_NAMES,
  TASK_ISLAND_OPTIONS,
  TASK_ISLAND_STAY_MS,
  TASK_ISLAND_WORK_MS,
  type TaskIslandItem,
} from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useRef, useState } from "react"

type TaskClockProps = {
  /** 第幾筆 */
  id: number
  /** 是不是完成了 */
  isDone: boolean
  /** 完成後的倒數是不是先停著 */
  isHeld: boolean
  /** 跑完了 */
  onDone: (id: number) => void
  /** 該收走了 */
  onRemove: (id: number) => void
}

/** 一筆任務的計時：跑完 → 完成；完成後停一陣子 → 收走。不畫東西 */
const TaskClock = memo(
  ({ id, isDone, isHeld, onDone, onRemove }: TaskClockProps) => {
    // 假任務跑完
    useTimeout(() => onDone(id), isDone ? undefined : TASK_ISLAND_WORK_MS)
    // 完成後倒數，停著的時候不數，放開後從頭數
    useTimeout(
      () => onRemove(id),
      isDone && !isHeld ? TASK_ISLAND_STAY_MS : undefined,
    )

    return null
  },
)

/** 背景處理中的膠囊：展開時不倒數與照樣倒數兩版 */
const TaskIslandDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(TASK_ISLAND_OPTIONS, "hold")
  /** 進行中與剛完成的任務 */
  const [tasks, setTasks] = useState<TaskIslandItem[]>([])
  /** 讀者是不是把膠囊點開了 */
  const [isOpened, setIsOpened] = useState(false)
  /** 加過幾筆 */
  const countRef = useRef(0)

  /** 膠囊上顯示的那一筆：最後加的 */
  const current = tasks.at(-1)
  /** 清單是不是開著：沒有任務就收起來 */
  const isOpen = isOpened && tasks.length > 0
  /** 當前版本的說明 */
  const note =
    TASK_ISLAND_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  /** 加一筆任務，滿了就不加 */
  const handleAdd = useMemoizedFn(() => {
    if (tasks.length >= TASK_ISLAND_MAX) return
    const name = TASK_ISLAND_NAMES[countRef.current % TASK_ISLAND_NAMES.length]
    countRef.current += 1
    setTasks((prev) => [...prev, { id: countRef.current, name, isDone: false }])
  })

  /** 某一筆跑完了 */
  const handleDone = useMemoizedFn((id: number) =>
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, isDone: true } : task)),
    ),
  )

  /** 某一筆該收走了 */
  const handleRemove = useMemoizedFn((id: number) =>
    setTasks((prev) => prev.filter((task) => task.id !== id)),
  )

  /** 點膠囊 → 展開或收起 */
  const handleToggle = useMemoizedFn(() => setIsOpened((prev) => !prev))

  /** 清空 */
  const handleReplay = useMemoizedFn(() => {
    setTasks([])
    setIsOpened(false)
  })

  return (
    <DemoCard
      className={styles.taskIslandDemo}
      title="背景處理中的膠囊"
      variant={variant}
      variantOptions={TASK_ISLAND_OPTIONS}
      onVariantChange={changeVariant}
      desc="好幾筆領取在背景進行時，共用一顆膠囊顯示最新那一筆，點開看全部。完成的項目停四秒自己收走；但點開來看的期間不倒數，收回去才重新數，東西不會在眼前消失。"
      note={note}
      onReplay={handleReplay}
      controls={[{ label: "加一筆任務", onClick: handleAdd }]}
    >
      <DemoCard.Col>
        <div className="taskIslandDemo-stage">
          {tasks.map((task) => (
            <TaskClock
              key={task.id}
              id={task.id}
              isDone={task.isDone}
              isHeld={isOpen && variant === "hold"}
              onDone={handleDone}
              onRemove={handleRemove}
            />
          ))}

          {/* 膠囊：狀態圓點 → 最新一筆 → 還有幾筆 */}
          <MotionButton
            className={clsx(
              "taskIslandDemo-pill",
              !current && "taskIslandDemo-pill--idle",
            )}
            disabled={!current}
            onClick={handleToggle}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={current ? `${current.id}-${current.isDone}` : "idle"}
                className="taskIslandDemo-pillBody"
                {...TASK_ISLAND_SWAP}
              >
                {current && (
                  <span
                    className={clsx(
                      "taskIslandDemo-dot",
                      current.isDone && "taskIslandDemo-dot--done",
                    )}
                  />
                )}
                <span className="taskIslandDemo-pillText">
                  {current
                    ? `${current.name}${current.isDone ? " · done" : ""}`
                    : "No tasks running"}
                </span>
              </motion.span>
            </AnimatePresence>
            {tasks.length > 1 && (
              <span className="taskIslandDemo-more">+{tasks.length - 1}</span>
            )}
          </MotionButton>

          {/* 展開的清單 */}
          <AnimatePresence>
            {isOpen && (
              <motion.ul
                key="panel"
                className="taskIslandDemo-panel"
                {...TASK_ISLAND_PANEL}
              >
                {tasks.map((task) => (
                  <li key={task.id} className="taskIslandDemo-row">
                    <span
                      className={clsx(
                        "taskIslandDemo-dot",
                        task.isDone && "taskIslandDemo-dot--done",
                      )}
                    />
                    <span className="taskIslandDemo-rowName">{task.name}</span>
                    <span className="taskIslandDemo-rowState">
                      {task.isDone ? "Done" : "Processing"}
                    </span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default TaskIslandDemo
