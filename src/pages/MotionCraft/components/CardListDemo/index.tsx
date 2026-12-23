import {
  createChainScheduler,
  LIST_BASELINE,
  LIST_CHAIN_VIEWPORT,
  LIST_DEMO_VARIANTS,
  LIST_RECIPES,
  LIST_VIEWPORT,
  type ListItemCustom,
  type ListRecipe,
  type ListRecipeKey,
} from "../../animations"
import {
  LIST_COUNT_OPTIONS,
  LIST_DEMO_CARDS_LONG,
  LIST_RECIPE_OPTIONS,
} from "../../constants"
import useDemoVariant from "../../hooks/useDemoVariant"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion, type MotionProps } from "framer-motion"
import { memo, useState } from "react"

type CardListProps = {
  /** 張數 */
  count: number
  /** 編排 */
  recipe: ListRecipe
}

/** 假任務卡列表：等級 & 進度條 & 獎勵 → 按鈕 */
const CardList = memo(({ count, recipe }: CardListProps) => {
  /** 接續段排隊器，列表重掛載就換一個 */
  const [chain] = useState(createChainScheduler)

  return (
    <motion.ul
      className="cardListDemo-list"
      variants={LIST_DEMO_VARIANTS}
      initial="enter"
      whileInView="settled"
      viewport={LIST_VIEWPORT}
      onViewportEnter={chain.trigger}
    >
      {LIST_DEMO_CARDS_LONG.slice(0, count).map((card, index) => {
        /** 列序與排隊器 */
        const custom: ListItemCustom = { index, chain }
        /** 首屏之後的卡自己滾到才觸發 */
        const chainTrigger: MotionProps | undefined =
          index >= recipe.stackDepth
            ? {
                initial: "enter",
                whileInView: "settled",
                viewport: LIST_CHAIN_VIEWPORT,
              }
            : undefined
        return (
          <motion.li
            key={card.level}
            className="cardListDemo-card"
            style={{ zIndex: count - index }}
            custom={custom}
            variants={recipe.card}
            {...chainTrigger}
          >
            <div className="cardListDemo-content">
              {/* 等級 & 進度條 */}
              <div className="cardListDemo-info">
                <span className="cardListDemo-level">Lv.{card.level}</span>
                <span className="cardListDemo-track">
                  <motion.span
                    className="cardListDemo-fill"
                    style={{ width: `${card.progress}%` }}
                    custom={custom}
                    variants={recipe.bar}
                  />
                </span>
              </div>
              {/* 獎勵 & 按鈕 */}
              <motion.div
                className="cardListDemo-side"
                custom={custom}
                variants={recipe.detail}
              >
                <span className="cardListDemo-reward">{card.reward}</span>
                <span className="cardListDemo-btn">CLAIM</span>
              </motion.div>
            </div>
          </motion.li>
        )
      })}
    </motion.ul>
  )
})

/** 卡片列表進場：現狀 vs 候選，可切張數 */
const CardListDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)
  /** 張數 */
  const [count, setCount] = useState(5)
  /** 右欄候選 */
  const {
    variant: recipeKey,
    variantLabel: recipeLabel,
    changeVariant,
  } = useDemoVariant(LIST_RECIPE_OPTIONS, "deal")

  /** 點重播 → 兩欄重掛載 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))
  /** 點候選 → 換右欄並重播 */
  const handleRecipe = useMemoizedFn((value: ListRecipeKey) => {
    changeVariant(value)
    setRound((prev) => prev + 1)
  })
  /** 點張數 → 換列表長度並重播 */
  const handleCount = useMemoizedFn((value: number) => setCount(value))

  return (
    <DemoCard
      className={styles.cardListDemo}
      title="卡片列表進場"
      variant={recipeKey}
      variantLabel={recipeLabel}
      desc="左欄是現狀（XBomb 任務卡），右欄切換疊牌攤開與跟隨重疊。切到 30 張：牌疊只疊首屏看得到的張數（這裡 4 張），之後每張從上一張底下滑出一格，一路接到最後一張，張數再多速度也一樣。"
      toolbar={
        <div className="cardListDemo-toolbar">
          {LIST_RECIPE_OPTIONS.map((option) => (
            <MotionButton
              key={option.value}
              className={clsx(
                "cardListDemo-option",
                option.value === recipeKey && "cardListDemo-option--active",
              )}
              onClick={() => handleRecipe(option.value)}
            >
              {option.label}
            </MotionButton>
          ))}
          {LIST_COUNT_OPTIONS.map((option) => (
            <MotionButton
              key={option.value}
              className={clsx(
                "cardListDemo-option",
                option.value === count && "cardListDemo-option--active",
              )}
              onClick={() => handleCount(option.value)}
            >
              {option.label}
            </MotionButton>
          ))}
          <MotionButton className="cardListDemo-replay" onClick={handleReplay}>
            重播
          </MotionButton>
        </div>
      }
    >
      <DemoCard.Col label="現狀 · XBomb 任務卡">
        {/* 重播輪次與張數變了就整個列表重掛載 */}
        <CardList
          key={`${round}-${count}`}
          count={count}
          recipe={LIST_BASELINE}
        />
      </DemoCard.Col>
      <DemoCard.Col label={recipeLabel}>
        <CardList
          key={`${round}-${count}-${recipeKey}`}
          count={count}
          recipe={LIST_RECIPES[recipeKey]}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default CardListDemo
