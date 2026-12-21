import DemoCard from "../DemoCard"
import {
  COMPARE_BASIC_MARK_VARIANTS,
  COMPARE_CARD_VARIANTS,
  COMPARE_CHECK_VARIANTS,
  COMPARE_LABEL_VARIANTS,
  COMPARE_PLUS_HEAD_VARIANTS,
  COMPARE_TABLE_VARIANTS,
} from "./animations"
import { COMPARE_ROWS } from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useState } from "react"

type CompareTableProps = {
  /** 重播輪次，變了就重掛載 */
  round: number
}

/** 比較表：項目名稱欄 → 普通欄 → 重點欄 */
const CompareTable = memo(({ round }: CompareTableProps) => (
  <motion.div
    key={round}
    className="compareDemo-table"
    variants={COMPARE_TABLE_VARIANTS}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true }}
  >
    {/* 項目名稱欄 */}
    <motion.div
      className={clsx("compareDemo-col", "compareDemo-col--label")}
      variants={COMPARE_LABEL_VARIANTS}
    >
      <span className="compareDemo-cell" />
      {COMPARE_ROWS.map((row) => (
        <span
          key={row.label}
          className={clsx("compareDemo-cell", "compareDemo-cell--label")}
        >
          {row.label}
        </span>
      ))}
    </motion.div>

    {/* 普通欄：標題 → 有或沒有 */}
    <div className="compareDemo-col">
      <motion.span
        className={clsx("compareDemo-cell", "compareDemo-cell--head")}
        variants={COMPARE_LABEL_VARIANTS}
      >
        BASIC
      </motion.span>
      {COMPARE_ROWS.map((row, index) => (
        <motion.span
          key={row.label}
          className="compareDemo-cell"
          custom={index}
          variants={COMPARE_BASIC_MARK_VARIANTS}
        >
          <span
            className={clsx(
              "compareDemo-mark",
              `compareDemo-mark--${row.basic ? "check" : "dash"}`,
            )}
          />
        </motion.span>
      ))}
    </div>

    {/* 重點欄：底 → 標題 → 逐列的勾 */}
    <div className={clsx("compareDemo-col", "compareDemo-col--plus")}>
      <div className="compareDemo-cardClip">
        <motion.div
          className="compareDemo-card"
          variants={COMPARE_CARD_VARIANTS}
        />
      </div>
      <motion.span
        className={clsx("compareDemo-cell", "compareDemo-cell--plusHead")}
        variants={COMPARE_PLUS_HEAD_VARIANTS}
      >
        PLUS
      </motion.span>
      {COMPARE_ROWS.map((row, index) => (
        <motion.span
          key={row.label}
          className="compareDemo-cell"
          custom={index}
          variants={COMPARE_CHECK_VARIANTS}
        >
          <span
            className={clsx(
              "compareDemo-mark",
              "compareDemo-mark--check",
              "compareDemo-mark--plus",
            )}
          />
        </motion.span>
      ))}
    </div>
  </motion.div>
))

/** 比較表重點欄揭曉 */
const CompareTableDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)

  /** 點重播 → 表格重掛載 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.compareDemo}
      title="比較表重點欄揭曉"
      desc="兩欄比較表。項目名稱一起出現，普通欄的記號由上到下快速帶過；停一拍後重點欄的標題彈出，底從標題等速往下長，下緣經過哪一列，那一列的勾才從下方浮上來。時間都花在想讓人看的那一欄。"
      toolbar={
        <MotionButton className="compareDemo-replay" onClick={handleReplay}>
          重播
        </MotionButton>
      }
    >
      <DemoCard.Col label="普通欄快速帶過 · 重點欄逐列揭曉">
        <CompareTable round={round} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default CompareTableDemo
