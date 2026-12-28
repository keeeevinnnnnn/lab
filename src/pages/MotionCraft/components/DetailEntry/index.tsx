import { DETAIL_ENTRY_DOTS, getMotionCraftDetailPath } from "../../constants"
import { MOTION_CRAFT_DETAILS } from "../../details"
import { startPageMorph } from "../../pageMorph"
import type { DetailReturnState } from "../../pageMorph/useDetailReturn"
import type { DemoCategory } from "../../types"
import {
  DETAIL_ENTRY_ARROW_VARIANTS,
  DETAIL_ENTRY_DOT_VARIANTS,
  DETAIL_ENTRY_VARIANTS,
} from "./animations"
import styles from "./index.module.scss"
import Spotlight from "@/components/Spotlight"
import { useMemoizedFn } from "ahooks"
import { motion, MotionConfig } from "framer-motion"
import { memo, type MouseEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"

const MotionLink = motion.create(Link)

type DetailEntryProps = {
  /** 哪一件 */
  name: string
  /** 全部頁目前的篩選，單件頁沒有 */
  category?: DemoCategory | "all"
}

/** 去對照頁的入口：有對照頁的那幾件才顯示 */
const DetailEntry = memo(({ name, category }: DetailEntryProps) => {
  /** 換頁 */
  const navigate = useNavigate()
  /** 目前這一頁 */
  const location = useLocation()

  /** 這一件的對照頁 */
  const detail = MOTION_CRAFT_DETAILS[name]

  /** 滑過或用鍵盤選到 → 先載好，點下去才不用等 */
  const handleLoad = useMemoizedFn(() =>
    Promise.all([import("../DetailPage"), detail.load()]),
  )
  /** 點入口 → 記下回來要還原的 → 換頁；要開新分頁的照瀏覽器原本的做 */
  const handleClick = useMemoizedFn(
    async (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      const card = event.currentTarget.closest("section")
      await handleLoad()
      const state: DetailReturnState = {
        card: name,
        isReturn: true,
        top: card?.getBoundingClientRect().top,
        category,
      }
      startPageMorph({
        way: "in",
        name,
        onSwap: () => {
          navigate(
            { pathname: location.pathname, search: location.search },
            { replace: true, state },
          )
          navigate(getMotionCraftDetailPath(name), {
            state: { isFromCard: true },
          })
        },
      })
    },
  )

  if (!detail) return null

  return (
    <MotionConfig reducedMotion="user">
      <MotionLink
        className={styles.detailEntry}
        to={getMotionCraftDetailPath(name)}
        data-entry={name}
        variants={DETAIL_ENTRY_VARIANTS}
        initial="rest"
        animate="rest"
        whileHover="hover"
        whileTap="tap"
        onPointerEnter={handleLoad}
        onFocus={handleLoad}
        onClick={handleClick}
      >
        <Spotlight />
        {/* 圖示：三顆圓點在一條線上，高低不同 */}
        <span className="detailEntry-icon">
          {DETAIL_ENTRY_DOTS.map((y) => (
            <motion.i key={y} custom={y} variants={DETAIL_ENTRY_DOT_VARIANTS} />
          ))}
        </span>
        <span className="detailEntry-label">比較 {detail.count} 種做法</span>
        <motion.svg
          className="detailEntry-arrow"
          viewBox="0 0 14 14"
          variants={DETAIL_ENTRY_ARROW_VARIANTS}
        >
          <path d="M2.5 7H11M7.5 3.5 11 7l-3.5 3.5" />
        </motion.svg>
      </MotionLink>
    </MotionConfig>
  )
})

export default DetailEntry
