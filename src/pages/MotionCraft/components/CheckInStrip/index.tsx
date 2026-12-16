import {
  CHECKIN_DAYS,
  CHECKIN_TODAY_DAY,
  CHECKIN_TODAY_INDEX,
  type CheckInPrize,
} from "../../constants"
import LotteryModal from "../Dialog/LotteryModal"
import {
  CHECKIN_VIEWPORT,
  CLAIMED_STAMP_POP,
  COIN_FLIP_OUT,
  getCenterScrollLeft,
  getLightGlideDuration,
  LIGHT_GLIDE_EASE,
  PRIZE_FLIP_IN,
  type CheckInItemCustom,
  type CheckInRecipe,
} from "./animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import NiceModal from "@ebay/nice-modal-react"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { animate, AnimatePresence, motion } from "framer-motion"
import { memo, useRef, useState } from "react"

type CheckInStripProps = {
  /** 編排 */
  recipe: CheckInRecipe
  /** 整排起跑的延後(s)，掛在看板裡等殼落定用 */
  startDelay?: number
  /** caller 定位用 */
  className?: string
}

/** 簽到進程：橫向滾動的一排日格，兩端箭頭一格一格看，點今天開抽獎 */
const CheckInStrip = memo(
  ({ recipe, startDelay = 0, className }: CheckInStripProps) => {
    /** 滾動容器 */
    const scrollerRef = useRef<HTMLUListElement>(null)
    /** 箭頭目前對準的格 */
    const focusRef = useRef(CHECKIN_TODAY_INDEX)
    /** 今天抽到的獎，抽完才有 */
    const [prize, setPrize] = useState<CheckInPrize | null>(null)

    /** 進視口 → 從最左滑到今天置中 */
    const handleEnter = useMemoizedFn(() => {
      const scroller = scrollerRef.current
      if (!scroller) return
      animate(0, getCenterScrollLeft(scroller, CHECKIN_TODAY_INDEX), {
        duration: getLightGlideDuration(CHECKIN_TODAY_INDEX),
        ease: LIGHT_GLIDE_EASE,
        delay: startDelay,
        onUpdate: (value) => {
          scroller.scrollLeft = value
        },
      })
    })

    /** 點箭頭 → 對準前一格 / 後一格並滾到正中 */
    const handleStep = useMemoizedFn((step: -1 | 1) => {
      const scroller = scrollerRef.current
      if (!scroller) return
      focusRef.current = Math.min(
        CHECKIN_DAYS.length - 1,
        Math.max(0, focusRef.current + step),
      )
      scroller.scrollTo({
        left: getCenterScrollLeft(scroller, focusRef.current),
        behavior: "smooth",
      })
    })

    /** 點今天 → 開抽獎 → 抽完把獎寫回這格 */
    const handleToday = useMemoizedFn(() => {
      if (prize) return
      NiceModal.show(LotteryModal, { day: CHECKIN_TODAY_DAY, onDone: setPrize })
    })

    return (
      <div className={clsx(styles.checkInStrip, className)}>
        {/* 上一天 */}
        <MotionButton
          className={clsx("checkInStrip-arrow", "checkInStrip-arrow--prev")}
          onClick={() => handleStep(-1)}
        >
          ‹
        </MotionButton>
        <motion.ul
          ref={scrollerRef}
          className="checkInStrip-list"
          initial="enter"
          whileInView="settled"
          viewport={CHECKIN_VIEWPORT}
          onViewportEnter={handleEnter}
        >
          {CHECKIN_DAYS.map((day, index) => {
            /** 列序、狀態、今天的列序、起跑延後 */
            const custom: CheckInItemCustom = {
              index,
              state: day.state,
              todayIndex: CHECKIN_TODAY_INDEX,
              offset: startDelay,
            }
            /** 今天且還沒抽 */
            const isTodayOpen = day.state === "today" && !prize
            return (
              <motion.li
                key={day.day}
                className={clsx(
                  "checkInStrip-cell",
                  `checkInStrip-cell--${day.state}`,
                  isTodayOpen && "checkInStrip-cell--open",
                )}
                custom={custom}
                variants={recipe.cell}
                onClick={isTodayOpen ? handleToday : undefined}
              >
                {/* 今天金底 */}
                {day.state === "today" && (
                  <motion.span
                    className="checkInStrip-gold"
                    custom={custom}
                    variants={recipe.gold}
                  />
                )}
                {/* 日期 */}
                <span className="checkInStrip-day">
                  {day.state === "today" ? "Today" : `Day ${day.day}`}
                </span>
                {/* 獎勵圖：今天抽完換成抽到的獎 */}
                <span className="checkInStrip-iconSlot">
                  <AnimatePresence initial={false}>
                    {day.state === "today" && prize ? (
                      <motion.span
                        key="prize"
                        {...PRIZE_FLIP_IN}
                        className="checkInStrip-prize"
                      >
                        {prize.icon}
                      </motion.span>
                    ) : (
                      <motion.span
                        key="coin"
                        className="checkInStrip-coin"
                        exit={COIN_FLIP_OUT}
                      />
                    )}
                  </AnimatePresence>
                </span>
                {/* 金額 */}
                <span className="checkInStrip-amount">
                  {day.state === "today" && prize ? prize.label : "₱100"}
                </span>
                {/* 已簽勾章 */}
                {day.state === "signed" && (
                  <motion.span
                    className="checkInStrip-stamp"
                    custom={custom}
                    variants={recipe.stamp}
                  />
                )}
                {/* 今天抽完蓋章：掛角落，不蓋住獎品 */}
                {day.state === "today" && prize && (
                  <motion.span
                    {...CLAIMED_STAMP_POP}
                    className={clsx(
                      "checkInStrip-stamp",
                      "checkInStrip-stamp--corner",
                    )}
                  />
                )}
                {/* 今天鈴鐺 */}
                {day.state === "today" && (
                  <motion.span
                    className="checkInStrip-bell"
                    custom={custom}
                    variants={recipe.bell}
                  />
                )}
              </motion.li>
            )
          })}
        </motion.ul>
        {/* 下一天 */}
        <MotionButton
          className={clsx("checkInStrip-arrow", "checkInStrip-arrow--next")}
          onClick={() => handleStep(1)}
        >
          ›
        </MotionButton>
      </div>
    )
  },
)

export default CheckInStrip
