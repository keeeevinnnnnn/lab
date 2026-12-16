import {
  CATEGORY_TABS,
  CATEGORY_TABS_HOVER_OPTIONS,
  type CategoryTabsHoverKey,
} from "../../constants"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { scrollChildToCenter } from "@/utils/scrollChildToCenter"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, useRef, useState } from "react"

/** 類別頁籤：主站獎勵中心的活動類別頁籤，可切 PC hover 候選 */
const CategoryTabsDemo = memo(() => {
  /** 頁籤列 */
  const tabsRef = useRef<HTMLDivElement>(null)
  /** 選中的類別，空字串是全部 */
  const [categoryId, setCategoryId] = useState("")
  /** PC hover 候選 */
  const [hoverKey, setHoverKey] = useState<CategoryTabsHoverKey>("ring")

  /** 當前候選標籤 */
  const hoverLabel =
    CATEGORY_TABS_HOVER_OPTIONS.find((option) => option.value === hoverKey)
      ?.label ?? ""

  /** 點頁籤 → 切換選中的類別 → 把它滾到可視區正中 */
  const handleSelect = useMemoizedFn((value: string, index: number) => {
    setCategoryId(value)
    if (tabsRef.current) scrollChildToCenter(tabsRef.current, index)
  })
  /** 點候選 → 換 hover 效果 */
  const handleHover = useMemoizedFn((value: CategoryTabsHoverKey) =>
    setHoverKey(value),
  )

  return (
    <DemoCard
      className={styles.categoryTabsDemo}
      title="類別頁籤 PC hover"
      desc="主站獎勵中心的活動類別頁籤。選中底是原本的做法；切換上方選項比較沒選中的頁籤在滑鼠移上去時的三種回饋。手機沒有 hover，不受影響。"
      toolbar={
        <div className="categoryTabsDemo-toolbar">
          {CATEGORY_TABS_HOVER_OPTIONS.map((option) => (
            <MotionButton
              key={option.value}
              className={clsx(
                "categoryTabsDemo-option",
                option.value === hoverKey && "categoryTabsDemo-option--active",
              )}
              onClick={() => handleHover(option.value)}
            >
              {option.label}
            </MotionButton>
          ))}
        </div>
      }
    >
      <DemoCard.Col label={hoverLabel}>
        {/* 頁籤列：全部 → 各類別 */}
        <div
          ref={tabsRef}
          className={clsx(
            "categoryTabsDemo-tabs",
            `categoryTabsDemo-tabs--${hoverKey}`,
          )}
        >
          {CATEGORY_TABS.map((tab, index) => (
            <MotionButton
              key={tab.value}
              className={clsx(
                "categoryTabsDemo-item",
                tab.value === categoryId && "categoryTabsDemo-item--active",
              )}
              onClick={() => handleSelect(tab.value, index)}
            >
              {/* PC hover 邊框光 */}
              <span className="categoryTabsDemo-ring">
                <span className="categoryTabsDemo-ringLight" />
              </span>
              {/* 全部圖示 */}
              {!tab.value && <span className="categoryTabsDemo-allIcon" />}
              <span className="categoryTabsDemo-name">{tab.label}</span>
            </MotionButton>
          ))}
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default CategoryTabsDemo
