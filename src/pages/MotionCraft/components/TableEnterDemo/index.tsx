import {
  TABLE_DEMO_VARIANTS,
  TABLE_RECIPES,
  type TableEnterKey,
  type TableRecipe,
} from "../../animations"
import {
  TABLE_DEMO_PAGES,
  TABLE_DEMO_SELF,
  TABLE_ENTER_OPTIONS,
} from "../../constants"
import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import MockTable from "../MockTable"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useState } from "react"

type RankBoardProps = {
  /** 編排 */
  recipe: TableRecipe
}

/** 假排行榜第一頁 */
const RankBoard = memo(({ recipe }: RankBoardProps) => {
  /** 第一頁資料 */
  const rows = TABLE_DEMO_PAGES[0]
  return (
    <motion.div
      variants={TABLE_DEMO_VARIANTS}
      initial="enter"
      animate="settled"
    >
      <MockTable
        headerVariants={recipe.header}
        bodyVariants={recipe.body}
        footerVariants={recipe.footer}
        footerIndex={rows.length + 1}
        self={TABLE_DEMO_SELF}
        selfBet={
          recipe.bet && (
            <MockTable.Bet
              value={TABLE_DEMO_SELF.bet}
              transition={recipe.bet(rows.length, rows.length)}
            />
          )
        }
      >
        {rows.map((row, index) => (
          <MockTable.Row
            key={row.rank}
            row={row}
            custom={index + 1}
            variants={recipe.row}
            bet={
              recipe.bet && (
                <MockTable.Bet
                  value={row.bet}
                  transition={recipe.bet(index, rows.length)}
                />
              )
            }
          />
        ))}
      </MockTable>
    </motion.div>
  )
})

/** 表格進場：四個候選切換 */
const TableEnterDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)
  /** 當前候選 */
  const {
    variant: recipeKey,
    variantLabel: recipeLabel,
    changeVariant,
  } = useDemoVariant(TABLE_ENTER_OPTIONS, "rows")

  /** 點重播 → 表格重掛載 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))
  /** 點候選 → 換編排並重播 */
  const handleRecipe = useMemoizedFn((value: TableEnterKey) => {
    changeVariant(value)
    setRound((prev) => prev + 1)
  })

  return (
    <DemoCard
      className={styles.tableEnterDemo}
      title="表格進場"
      variant={recipeKey}
      variantLabel={recipeLabel}
      desc="A 逐列亮起，節奏照規範下限；B 表身整塊從表頭底下拉下來；C 列整批快速亮起，投注額逐列從 0 滾上來當主角；D 捲簾拉下時每列一露出數字就開始滾。"
      toolbar={
        <div className="tableEnterDemo-toolbar">
          {TABLE_ENTER_OPTIONS.map((option) => (
            <MotionButton
              key={option.value}
              className={clsx(
                "tableEnterDemo-option",
                option.value === recipeKey && "tableEnterDemo-option--active",
              )}
              onClick={() => handleRecipe(option.value)}
            >
              {option.label}
            </MotionButton>
          ))}
          <MotionButton
            className="tableEnterDemo-replay"
            onClick={handleReplay}
          >
            重播
          </MotionButton>
        </div>
      }
    >
      <DemoCard.Col label={recipeLabel}>
        <RankBoard
          key={`${round}-${recipeKey}`}
          recipe={TABLE_RECIPES[recipeKey]}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default TableEnterDemo
