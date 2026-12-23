import {
  PANEL_BG_HIDE_TRANSITION,
  PANEL_BG_SHOW_TRANSITION,
  PANEL_SLIDE_VARIANTS,
  PANEL_TAB_INDICATOR_TRANSITION,
} from "../../animations"
import { PANEL_TABS } from "../../constants"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useState } from "react"

type PanelStageProps = {
  /** 當前面板序號 */
  active: number
  /** 切換方向，1 往右走、-1 往左走 */
  direction: number
}

type PanelBodyProps = {
  /** 當前面板序號 */
  active: number
}

/** 面板內文：標題 → 兩行假文字 */
const PanelBody = memo(({ active }: PanelBodyProps) => (
  <>
    <span className="panelDemo-panelTitle">{PANEL_TABS[active].label}</span>
    <span className="panelDemo-panelLine" />
    <span className="panelDemo-panelLine" />
  </>
))

type SlideStageProps = PanelStageProps & {
  /** 底色疊層順序，最後一個在最上層 */
  bgStack: number[]
  /** 某層底色淡滿 */
  onBgSettled: (value: number) => void
}

/** 面板舞台：底色層常駐 → 只有內容互換 */
const SlideStage = memo(
  ({ active, direction, bgStack, onBgSettled }: SlideStageProps) => (
    <div className="panelDemo-stage">
      {/* 底色層 */}
      <div className="panelDemo-bgs">
        {PANEL_TABS.map((tab) => {
          /** 疊層序，-1 表示不在疊層裡 */
          const layer = bgStack.indexOf(tab.value)
          return (
            <motion.span
              key={tab.value}
              className={clsx("panelDemo-bg", `panelDemo-bg--${tab.value}`)}
              style={{ zIndex: layer + 1 }}
              initial={false}
              animate={{ opacity: layer >= 0 ? 1 : 0 }}
              transition={
                layer >= 0 ? PANEL_BG_SHOW_TRANSITION : PANEL_BG_HIDE_TRANSITION
              }
              onAnimationComplete={() => onBgSettled(tab.value)}
            />
          )
        })}
      </div>
      {/* 內容 */}
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.div
          key={active}
          className="panelDemo-panel"
          custom={direction}
          variants={PANEL_SLIDE_VARIANTS}
          initial="enter"
          animate="center"
          exit="exit"
        >
          <PanelBody active={active} />
        </motion.div>
      </AnimatePresence>
    </div>
  ),
)

/** 面板互換：進右出左、退場更短 */
const PanelDemo = memo(() => {
  /** 當前 tab */
  const [active, setActive] = useState(0)
  /** 最近一次切換方向 */
  const [direction, setDirection] = useState(1)
  /** 底色疊層順序，最後一個在最上層 */
  const [bgStack, setBgStack] = useState([0])

  /** 點 tab → 記方向 → 新底色疊到最上層 → 切面板 */
  const handleSelect = useMemoizedFn((value: number) => {
    if (value === active) return
    setDirection(value > active ? 1 : -1)
    setBgStack((prev) => [...prev.filter((v) => v !== value), value])
    setActive(value)
  })

  /** 最上層底色淡滿 → 撤掉底下所有層 */
  const handleBgSettled = useMemoizedFn((value: number) =>
    setBgStack((prev) => (prev.at(-1) === value ? [value] : prev)),
  )

  return (
    <DemoCard
      className={styles.panelDemo}
      title="面板互換"
      desc="退場要有空間語意：新內容從前進方向推入、舊內容往同方向退出，退場比進場短。底色不跟著淡入淡出，新底色蓋在舊底色上，切換時畫面不會變暗。"
      note="底色不閃，新內容從切換的方向推進來"
      toolbar={
        <div className="panelDemo-tabs">
          {PANEL_TABS.map((tab) => {
            const isActive = tab.value === active
            return (
              <MotionButton
                key={tab.value}
                className={clsx(
                  "panelDemo-tab",
                  isActive && "panelDemo-tab--active",
                )}
                onClick={() => handleSelect(tab.value)}
              >
                {/* 選中膠囊 */}
                {isActive && (
                  <motion.span
                    className="panelDemo-indicator"
                    layoutId="panelDemoIndicator"
                    transition={PANEL_TAB_INDICATOR_TRANSITION}
                  />
                )}
                <span className="panelDemo-tabLabel">{tab.label}</span>
              </MotionButton>
            )
          })}
        </div>
      }
    >
      <DemoCard.Col>
        <SlideStage
          active={active}
          direction={direction}
          bgStack={bgStack}
          onBgSettled={handleBgSettled}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default PanelDemo
