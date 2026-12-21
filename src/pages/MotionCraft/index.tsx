import { FILTER_INDICATOR_TRANSITION } from "./animations"
import { DEMO_CATEGORY_TABS } from "./constants"
import { MOTION_CRAFT_DEMO_COUNTS, MOTION_CRAFT_DEMOS } from "./demos"
import styles from "./index.module.scss"
import type { DemoCategory } from "./types"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { useMemo, useState } from "react"

/** 動效配方展示頁：一張卡一個效果，可按分類篩選 */
const MotionCraft = () => {
  /** 當前分類 */
  const [category, setCategory] = useState<DemoCategory | "all">("all")

  /** 當前分類下的 demo，編號照全頁順序 */
  const visibleDemos = useMemo(
    () =>
      MOTION_CRAFT_DEMOS.map((demo, index) => ({
        ...demo,
        no: String(index + 1).padStart(2, "0"),
      })).filter((demo) => category === "all" || demo.category === category),
    [category],
  )

  /** 點分類 → 篩選 */
  const handleCategory = useMemoizedFn((value: DemoCategory | "all") =>
    setCategory(value),
  )

  return (
    <div className={styles.motionCraft}>
      <div className="motionCraft-inner">
        {/* 分類篩選 */}
        <nav className="motionCraft-filter">
          {DEMO_CATEGORY_TABS.map((tab) => {
            const isActive = tab.value === category
            return (
              <MotionButton
                key={tab.value}
                className={clsx(
                  "motionCraft-filterItem",
                  isActive && "motionCraft-filterItem--active",
                )}
                onClick={() => handleCategory(tab.value)}
              >
                {/* 選中底 */}
                {isActive && (
                  <motion.span
                    className="motionCraft-filterIndicator"
                    layoutId="motionCraftFilter"
                    layoutDependency={category}
                    transition={FILTER_INDICATOR_TRANSITION}
                  />
                )}
                <span className="motionCraft-filterLabel">{tab.label}</span>
                <sup className="motionCraft-filterCount">
                  {MOTION_CRAFT_DEMO_COUNTS[tab.value]}
                </sup>
              </MotionButton>
            )
          })}
        </nav>

        {/* demo 卡片格 */}
        <div className="motionCraft-grid">
          {visibleDemos.map((demo) => (
            <article key={demo.name} className="motionCraft-card">
              {/* 編號 & 分類 */}
              <div className="motionCraft-cardHead">
                <span className="motionCraft-cardNo">{demo.no}</span>
                <span className="motionCraft-cardCategory">
                  {
                    DEMO_CATEGORY_TABS.find(
                      (tab) => tab.value === demo.category,
                    )?.label
                  }
                </span>
              </div>
              <demo.Component />
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MotionCraft
