import {
  TABLE_DEMO_VARIANTS,
  TABLE_PAGE_PUSH_ROW,
  TABLE_PAGE_SKELETON,
  type TablePageRowCustom,
} from "../../animations"
import {
  TABLE_DEMO_PAGES,
  TABLE_DEMO_SELF,
  TABLE_PAGE_LOADING_MS,
} from "../../constants"
import DemoCard from "../DemoCard"
import MockTable from "../MockTable"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useState } from "react"

type PagedTableProps = {
  /** 當前頁 */
  page: number
  /** 換頁方向：1 下一頁、-1 上一頁 */
  direction: number
  /** 載入中 */
  loading: boolean
  /** 換過頁才播新列進場，首次掛載直接顯示 */
  hasSwapped: boolean
}

/** 分頁排行榜：表身 & 載入骨架 */
const PagedTable = memo(
  ({ page, direction, loading, hasSwapped }: PagedTableProps) => {
    /** 當前頁資料 */
    const rows = TABLE_DEMO_PAGES[page]
    return (
      <MockTable self={TABLE_DEMO_SELF}>
        <motion.div
          key={page}
          variants={TABLE_DEMO_VARIANTS}
          initial={hasSwapped ? "enter" : false}
          animate="settled"
        >
          {rows.map((row, index) => {
            /** 列序與換頁方向 */
            const custom: TablePageRowCustom = { index, direction }
            return (
              <MockTable.Row
                key={row.rank}
                row={row}
                custom={custom}
                variants={TABLE_PAGE_PUSH_ROW}
              />
            )
          })}
        </motion.div>
        {/* 載入骨架 */}
        <AnimatePresence>
          {loading && (
            <motion.div {...TABLE_PAGE_SKELETON}>
              <MockTable.Skeleton rows={rows.length} />
            </motion.div>
          )}
        </AnimatePresence>
      </MockTable>
    )
  },
)

/** 表格換頁：骨架蓋住 → 新列方向推入 */
const TablePageDemo = memo(() => {
  /** 當前頁 */
  const [page, setPage] = useState(0)
  /** 載入中要切去的頁，null 表示沒在載入 */
  const [pendingPage, setPendingPage] = useState<number | null>(null)
  /** 換頁方向 */
  const [direction, setDirection] = useState(1)
  /** 換過頁 */
  const [hasSwapped, setHasSwapped] = useState(false)

  /** 載入中 */
  const loading = pendingPage !== null

  /** 點上一頁 / 下一頁 → 骨架蓋上 → 假載入結束換資料 */
  const handleTurn = useMemoizedFn((step: number) => {
    const next = page + step
    if (loading || next < 0 || next >= TABLE_DEMO_PAGES.length) return
    setDirection(step)
    setPendingPage(next)
  })

  // 假載入結束 → 換頁
  useTimeout(
    () => {
      if (pendingPage === null) return
      setPage(pendingPage)
      setHasSwapped(true)
      setPendingPage(null)
    },
    loading ? TABLE_PAGE_LOADING_MS : undefined,
  )

  return (
    <DemoCard
      className={styles.tablePageDemo}
      title="表格換頁"
      desc="骨架先蓋住舊資料、資料到了骨架淡出，新列從前進方向錯開推入，下一頁從右、上一頁從左。"
      note="先顯示載入中，新資料從換頁方向滑進來"
      toolbar={
        <div className="tablePageDemo-toolbar">
          <MotionButton
            className="tablePageDemo-turn"
            disabled={page === 0}
            onClick={() => handleTurn(-1)}
          >
            上一頁
          </MotionButton>
          <span className="tablePageDemo-page">
            {page + 1} / {TABLE_DEMO_PAGES.length}
          </span>
          <MotionButton
            className="tablePageDemo-turn"
            disabled={page === TABLE_DEMO_PAGES.length - 1}
            onClick={() => handleTurn(1)}
          >
            下一頁
          </MotionButton>
        </div>
      }
    >
      <DemoCard.Col>
        <PagedTable
          page={page}
          direction={direction}
          loading={loading}
          hasSwapped={hasSwapped}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default TablePageDemo
