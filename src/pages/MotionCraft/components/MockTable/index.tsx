import type { MockRankRow } from "../../types"
import styles from "./index.module.scss"
import { formatThousand } from "@/utils/tool"
import { useMount } from "ahooks"
import clsx from "clsx"
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionProps,
  type ValueAnimationTransition,
  type Variants,
} from "framer-motion"
import { memo, type ReactNode } from "react"

type RollingBetProps = {
  /** 投注額 */
  value: number
  /** 從 0 滾到實際值的過場，不傳就直接顯示 */
  transition?: ValueAnimationTransition<number>
}

/** 投注額 */
const RollingBet = memo(({ value, transition }: RollingBetProps) => {
  /** 目前顯示值 */
  const current = useMotionValue(transition ? 0 : value)
  /** 千分位金額文字 */
  const text = useTransform(
    current,
    (latest) => `₱${formatThousand(Math.round(latest), 0)}`,
  )

  // 掛載即從 0 滾到實際值
  useMount(() => {
    if (transition) animate(current, value, transition)
  })

  return <motion.span>{text}</motion.span>
})

type MockRowProps = MotionProps & {
  /** 列資料 */
  row: MockRankRow
  /** 投注額欄內容，不傳顯示靜態金額 */
  bet?: ReactNode
  /** 是 Myself 表尾 */
  isFooter?: boolean
}

/** 表身一列：名次 / 帳號 / 投注額 / 獎勵 */
const MockRow = memo(({ row, bet, isFooter, ...motionProps }: MockRowProps) => (
  <motion.div
    className={clsx("mockTable-row", isFooter && "mockTable-row--footer")}
    {...motionProps}
  >
    <span className="mockTable-cell mockTable-cell--rank">{row.rank}</span>
    <span className="mockTable-cell">{row.account}</span>
    <span className="mockTable-cell mockTable-cell--bet">
      {bet ?? `₱${formatThousand(row.bet, 0)}`}
    </span>
    <span className="mockTable-cell mockTable-cell--reward">{row.reward}</span>
  </motion.div>
))

type MockSkeletonProps = {
  /** 列數 */
  rows: number
}

/** 骨架：每列四條灰條 */
const MockSkeleton = memo(({ rows }: MockSkeletonProps) => (
  <div className="mockTable-skeleton">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="mockTable-skeletonRow">
        <span className="mockTable-skeletonBar" />
        <span className="mockTable-skeletonBar" />
        <span className="mockTable-skeletonBar" />
        <span className="mockTable-skeletonBar" />
      </div>
    ))}
  </div>
))

type MockTableProps = {
  /** 表頭編排 */
  headerVariants?: Variants
  /** 表身內層編排 */
  bodyVariants?: Variants
  /** 表尾編排 */
  footerVariants?: Variants
  /** 表尾列序，接在最後一列之後 */
  footerIndex?: number
  /** 自己那列 */
  self: MockRankRow
  /** 自己投注額欄內容 */
  selfBet?: ReactNode
  /** 表身內容 */
  children: ReactNode
}

/** 假排行榜：表頭 → 表身 → Myself 表尾 */
const MockTableBase = memo(
  ({
    headerVariants,
    bodyVariants,
    footerVariants,
    footerIndex = 0,
    self,
    selfBet,
    children,
  }: MockTableProps) => (
    <div className={styles.mockTable}>
      {/* 表頭 */}
      <motion.div
        className="mockTable-header"
        custom={0}
        variants={headerVariants}
      >
        <span className="mockTable-cell mockTable-cell--rank">#</span>
        <span className="mockTable-cell">User</span>
        <span className="mockTable-cell mockTable-cell--bet">Bet</span>
        <span className="mockTable-cell mockTable-cell--reward">Prize</span>
      </motion.div>
      {/* 表身 */}
      <div className="mockTable-body">
        <motion.div className="mockTable-bodyInner" variants={bodyVariants}>
          {children}
        </motion.div>
      </div>
      {/* 表尾 */}
      <MockRow
        isFooter
        row={self}
        bet={selfBet}
        custom={footerIndex}
        variants={footerVariants}
      />
    </div>
  ),
)

const MockTable = Object.assign(MockTableBase, {
  Row: MockRow,
  Bet: RollingBet,
  Skeleton: MockSkeleton,
})

export default MockTable
